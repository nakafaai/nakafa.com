import { DEFAULT_TITLE } from "@repo/backend/client/nina/presentation";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import chatsTable from "@repo/backend/confect/_generated/tables/chats";
import ninaTurnsTable from "@repo/backend/confect/_generated/tables/ninaTurns";
import { openChat, sealTitle } from "@repo/backend/confect/chats/title";
import spec from "@repo/backend/confect/nina/presentation.spec";
import { Effect, Layer } from "effect";

const save = FunctionImpl.make(
  spec,
  "save",
  Effect.fn("nina.presentation.save")(function* (args) {
    const reader = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const turn = yield* reader
      .table(ninaTurnsTable)
      .get(args.turnId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (
      !turn ||
      turn.state.status === "failed" ||
      turn.state.status === "cancelled"
    ) {
      return null;
    }
    const chat = yield* reader
      .table(chatsTable)
      .get(turn.chatId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (!chat) {
      return null;
    }
    // Both rows are loaded already, so each is written back whole: a `patch`
    // would read it once more.
    if (args.suggestions) {
      yield* writer
        .table(ninaTurnsTable)
        .replace(turn._id, { ...turn, suggestions: args.suggestions })
        .pipe(Effect.orDie);
    }
    if (!args.title) {
      return null;
    }
    // Only a chat that still has the default title takes the generated one.
    const current = (yield* openChat(chat)).title;
    if (!current || current === DEFAULT_TITLE) {
      yield* writer
        .table(chatsTable)
        .replace(chat._id, {
          ...chat,
          title: yield* sealTitle(chat.userId, args.title),
        })
        .pipe(Effect.orDie);
    }
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(save),
  GroupImpl.finalize
);
