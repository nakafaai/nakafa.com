import triggersInternal from "@repo/backend/confect/_generated/refs/triggers.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import ninaFilesTable from "@repo/backend/confect/_generated/tables/ninaFiles";
import ninaSummariesTable from "@repo/backend/confect/_generated/tables/ninaSummaries";
import ninaTurnsTable from "@repo/backend/confect/_generated/tables/ninaTurns";
import { deleteFile } from "@repo/backend/confect/bucket/file";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import spec from "@repo/backend/confect/triggers/chats/cleanup.spec";
import { Duration, Effect, Layer } from "effect";

const cleanupDeletedChat = FunctionImpl.make(
  spec,
  "cleanupDeletedChat",
  Effect.fn("triggers.chats.cleanup.cleanupDeletedChat")(function* (args) {
    const reader = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    // The rolling summary holds conversation content, so it leaves with the chat.
    const summary = yield* reader
      .table(ninaSummariesTable)
      .get("by_chatId", args.chatId)
      .pipe(
        Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (summary) {
      yield* writer
        .table(ninaSummariesTable)
        .delete(summary._id)
        .pipe(Effect.orDie);
    }
    const turns = yield* reader
      .table(ninaTurnsTable)
      .index("by_chatId_and_order", (index) => index.eq("chatId", args.chatId))
      .take(20)
      .pipe(Effect.orDie);
    for (const turn of turns) {
      yield* writer.table(ninaTurnsTable).delete(turn._id).pipe(Effect.orDie);
    }
    // The files the learner sent leave the bucket with the chat (ADR 0028).
    const files = yield* reader
      .table(ninaFilesTable)
      .index("by_chatId", (index) => index.eq("chatId", args.chatId))
      .take(20)
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      files,
      (file) =>
        Effect.andThen(
          writer.table(ninaFilesTable).delete(file._id).pipe(Effect.orDie),
          deleteFile(file.fileId)
        ),
      { discard: true }
    );
    if (turns.length < 20 && files.length < 20) {
      return null;
    }
    const scheduler = yield* Scheduler;
    yield* scheduler.runAfter(
      Duration.zero,
      triggersInternal.chats.cleanup.cleanupDeletedChat,
      args
    );
    return null;
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(cleanupDeletedChat),
  Layer.provide(atomic),
  GroupImpl.finalize
);
