import type { ClassroomThreadsDoc } from "@repo/backend/confect/_generated/docs";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import classroomMessagesTable from "@repo/backend/confect/_generated/tables/classroomMessages";
import classroomThreadsTable from "@repo/backend/confect/_generated/tables/classroomThreads";
import { Class } from "@repo/backend/confect/classroom/access";
import { isArchived, onShelf } from "@repo/backend/confect/classroom/archive";
import { classAccess } from "@repo/backend/confect/classroom/authority";
import { takeUploads } from "@repo/backend/confect/classroom/forum/attach";
import {
  DiscussionsClosed,
  MessageEmpty,
} from "@repo/backend/confect/classroom/forum/errors";
import { nextRepliers } from "@repo/backend/confect/classroom/forum/face";
import {
  channelOpen,
  classChannel,
  classThread,
  missing,
  nextThreadNumber,
  refuseArchived,
} from "@repo/backend/confect/classroom/forum/lookup";
import { moveMark } from "@repo/backend/confect/classroom/forum/mark";
import { messageField } from "@repo/backend/confect/classroom/forum/message";
import {
  checkMentions,
  noticeMentions,
} from "@repo/backend/confect/classroom/forum/notice";
import {
  managesForum,
  opensDiscussions,
} from "@repo/backend/confect/classroom/forum/policy";
import { archive, restore } from "@repo/backend/confect/classroom/forum/shelf";
import { start } from "@repo/backend/confect/classroom/forum/start";
import { titleField } from "@repo/backend/confect/classroom/forum/thread";
import spec from "@repo/backend/confect/classroom/forum/threads.spec";
import {
  discussionViews,
  messageView,
  messageViews,
  schoolKeys,
} from "@repo/backend/confect/classroom/forum/views";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import { sealText } from "@repo/backend/confect/vault/text";
import { Array as Arr, Clock, Effect, Layer, Option, Struct } from "effect";

/**
 * A discussion as its own page shows it: its channel, its summary, and the
 * message that opened it, found in its channel by the key the two share.
 */
const threadView = Effect.fn("classroom.forum.threads.view")(function* (
  thread: ClassroomThreadsDoc
) {
  const opening = yield* (yield* DatabaseReader)
    .table(classroomMessagesTable)
    .index("by_channelId_and_clientKey", (query) =>
      query.eq("channelId", thread.channelId).eq("clientKey", thread.clientKey)
    )
    .first()
    .pipe(Effect.orDie, Effect.flatMap(Effect.fromOption), Effect.orDie);
  const [discussion] = yield* discussionViews([thread]);
  return {
    channelId: thread.channelId,
    discussion,
    id: thread._id,
    opening: yield* messageView(opening),
  };
});

/**
 * One page of a class's discussions, the newest first, each read for the viewer.
 * The read is indexed by class and bounded by the page size.
 */
const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("classroom.forum.threads.list")(function* ({
    archived = false,
    paginationOpts,
  }) {
    const row = yield* Class;
    const found = yield* (yield* DatabaseReader)
      .table(classroomThreadsTable)
      .index(
        "by_classId_and_number",
        (query) => query.eq("classId", row._id),
        "desc"
      )
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    const shelf = onShelf(found.page, archived);
    const discussions = yield* discussionViews(shelf);
    return Struct.assign(found, {
      page: Arr.zipWith(shelf, discussions, (thread, discussion) => ({
        archived: isArchived(thread),
        channelId: thread.channelId,
        discussion,
      })),
    });
  })
);

/**
 * Opens a discussion in a channel: its title and its first message, both sealed
 * with the school key, under the next number of the class. A subject teacher
 * always opens one, and a member of the class only while the school lets students
 * open discussions. The opener has read the discussion and the channel up to it.
 * A repeat of the opener's client key in the channel answers the discussion it
 * opened and writes nothing.
 */
const open = FunctionImpl.make(
  spec,
  "open",
  Effect.fn("classroom.forum.threads.open")(function* ({
    channelId,
    clientKey,
    mentions,
    text,
    title,
  }) {
    const principal = yield* Member;
    const row = yield* Class;
    const channel = yield* classChannel(channelId, "forum.post");
    yield* refuseArchived(channel);
    const reader = yield* DatabaseReader;
    const sent = yield* reader
      .table(classroomMessagesTable)
      .index("by_channelId_and_clientKey", (query) =>
        query.eq("channelId", channel._id).eq("clientKey", clientKey)
      )
      .first()
      .pipe(Effect.orDie);
    if (Option.isSome(sent)) {
      if (
        sent.value.authorId !== principal.person._id ||
        sent.value.startsThreadId === undefined
      ) {
        return yield* missing("forum.post");
      }
      return yield* threadView(
        yield* reader
          .table(classroomThreadsTable)
          .get(sent.value.startsThreadId)
          .pipe(Effect.orDie)
      );
    }
    if (!(yield* opensDiscussions(row, principal))) {
      return yield* new DiscussionsClosed();
    }
    const checked = yield* checkMentions(row, mentions);
    const keys = yield* schoolKeys(row.tenantId);
    const fields = { channelId: channel._id, classId: row._id, clientKey };
    const createdAt = yield* Clock.currentTimeMillis;
    const writer = yield* DatabaseWriter;
    const threadId = yield* writer
      .table(classroomThreadsTable)
      .insert({
        ...fields,
        authorId: principal.person._id,
        createdAt,
        number: yield* nextThreadNumber(),
        replies: 0,
        sealedTitle: yield* sealText(keys, titleField(fields), title).pipe(
          Effect.orDie
        ),
        tenantId: row.tenantId,
      })
      .pipe(Effect.orDie);
    const messageId = yield* writer
      .table(classroomMessagesTable)
      .insert({
        ...fields,
        authorId: principal.person._id,
        createdAt,
        mentions: checked.stored,
        sealedText: yield* sealText(keys, messageField(fields), text).pipe(
          Effect.orDie
        ),
        startsThreadId: threadId,
        tenantId: row.tenantId,
      })
      .pipe(Effect.orDie);
    yield* noticeMentions(messageId, row, createdAt, checked);
    yield* moveMark(
      principal.person._id,
      row,
      { channelId: channel._id, threadId: undefined },
      createdAt
    );
    yield* moveMark(
      principal.person._id,
      row,
      { channelId: channel._id, threadId },
      createdAt
    );
    return yield* threadView(
      yield* reader
        .table(classroomThreadsTable)
        .get(threadId)
        .pipe(Effect.orDie)
    );
  })
);

/**
 * Renames a discussion: its title is sealed anew, and the opening message and every reader show
 * it at once. Whoever opened the discussion may rename it, and so may whoever manages the class's
 * forum. Anyone else who writes in the class meets it as a missing object.
 */
const rename = FunctionImpl.make(
  spec,
  "rename",
  Effect.fn("classroom.forum.threads.rename")(function* ({ number, title }) {
    const principal = yield* Member;
    const row = yield* Class;
    const thread = yield* classThread(number, "forum.post");
    const allowed =
      thread.authorId === principal.person._id || (yield* managesForum(row));
    if (!allowed) {
      return yield* missing("forum.post");
    }
    const sealedTitle = yield* sealText(
      yield* schoolKeys(row.tenantId),
      titleField(thread),
      title
    ).pipe(Effect.orDie);
    yield* (yield* DatabaseWriter)
      .table(classroomThreadsTable)
      .patch(thread._id, { sealedTitle })
      .pipe(Effect.orDie);
    return null;
  })
);

/** One discussion of the class by its number. */
const get = FunctionImpl.make(
  spec,
  "get",
  Effect.fn("classroom.forum.threads.get")(function* ({ number }) {
    return yield* threadView(yield* classThread(number, "forum.read"));
  })
);

/**
 * One page of a discussion's replies, newest first, so the discussion loads older
 * ones as the reader scrolls up. The read is indexed by the discussion and
 * bounded by the page size.
 */
const replies = FunctionImpl.make(
  spec,
  "replies",
  Effect.fn("classroom.forum.threads.replies")(function* ({
    number,
    paginationOpts,
  }) {
    const thread = yield* classThread(number, "forum.read");
    const found = yield* (yield* DatabaseReader)
      .table(classroomMessagesTable)
      .index("by_threadId", (query) => query.eq("threadId", thread._id), "desc")
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    return Struct.assign(found, { page: yield* messageViews(found.page) });
  })
);

/**
 * Replies in a discussion, sealed with the school key: the discussion counts the
 * reply and its time, and the sender has read the discussion up to it. A repeat
 * of the sender's client key in the channel answers that reply and writes
 * nothing.
 */
const reply = FunctionImpl.make(
  spec,
  "reply",
  Effect.fn("classroom.forum.threads.reply")(function* ({
    attachments,
    clientKey,
    mentions,
    number,
    text,
  }) {
    const { person } = yield* Member;
    const row = yield* Class;
    const thread = yield* classThread(number, "forum.post");
    yield* channelOpen(thread.channelId);
    const reader = yield* DatabaseReader;
    const sent = yield* reader
      .table(classroomMessagesTable)
      .index("by_channelId_and_clientKey", (query) =>
        query.eq("channelId", thread.channelId).eq("clientKey", clientKey)
      )
      .first()
      .pipe(Effect.orDie);
    if (Option.isSome(sent)) {
      if (
        sent.value.authorId !== person._id ||
        sent.value.threadId !== thread._id
      ) {
        return yield* missing("forum.post");
      }
      return yield* messageView(sent.value);
    }
    if (text === "" && Arr.isReadonlyArrayEmpty(attachments)) {
      return yield* new MessageEmpty();
    }
    const checked = yield* checkMentions(row, mentions);
    const fields = { channelId: thread.channelId, classId: row._id, clientKey };
    const files = yield* takeUploads(attachments);
    const createdAt = yield* Clock.currentTimeMillis;
    const writer = yield* DatabaseWriter;
    const messageId = yield* writer
      .table(classroomMessagesTable)
      .insert({
        ...fields,
        authorId: person._id,
        createdAt,
        mentions: checked.stored,
        sealedText: yield* sealText(
          yield* schoolKeys(row.tenantId),
          messageField(fields),
          text
        ).pipe(Effect.orDie),
        tenantId: row.tenantId,
        threadId: thread._id,
        ...(Arr.isReadonlyArrayEmpty(files) ? {} : { attachments: files }),
      })
      .pipe(Effect.orDie);
    yield* noticeMentions(messageId, row, createdAt, checked);
    yield* writer
      .table(classroomThreadsTable)
      .replace(
        thread._id,
        Struct.assign(Struct.omit(thread, ["_creationTime", "_id"]), {
          lastReplyAt: createdAt,
          repliers: nextRepliers(thread.repliers, {
            _tag: "person",
            id: person._id,
          }),
          replies: thread.replies + 1,
        })
      )
      .pipe(Effect.orDie);
    yield* moveMark(
      person._id,
      row,
      { channelId: thread.channelId, threadId: thread._id },
      createdAt
    );
    return yield* messageView(
      yield* reader
        .table(classroomMessagesTable)
        .get(messageId)
        .pipe(Effect.orDie)
    );
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(list),
  Layer.provide(start),
  Layer.provide(open),
  Layer.provide(archive),
  Layer.provide(restore),
  Layer.provide(rename),
  Layer.provide(get),
  Layer.provide(replies),
  Layer.provide(reply),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(classAccess),
  GroupImpl.finalize
);
