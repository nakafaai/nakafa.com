import type { GenericId } from "@confect/core";
import type { ClassroomChannelsDoc } from "@repo/backend/confect/_generated/docs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classroomChannelsTable from "@repo/backend/confect/_generated/tables/classroomChannels";
import classroomMessagesTable from "@repo/backend/confect/_generated/tables/classroomMessages";
import classroomThreadsTable from "@repo/backend/confect/_generated/tables/classroomThreads";
import { AccessDenied } from "@repo/backend/confect/access/errors";
import { Class } from "@repo/backend/confect/classroom/access";
import { isArchived } from "@repo/backend/confect/classroom/archive";
import { ChannelArchived } from "@repo/backend/confect/classroom/forum/errors";
import { Effect, Option } from "effect";

/** The forum actions a lookup refuses under. */
type ForumAction = "forum.manage" | "forum.post" | "forum.read";

/** A channel, a message or a discussion that is not the allowed class's own, refused as a missing object. */
export const missing = (action: ForumAction) =>
  new AccessDenied({ action, reason: "resource" });

/** The channel a call names, when it belongs to the class the check allowed. */
export const classChannel = Effect.fn("classroom.forum.lookup.channel")(
  function* (
    channelId: GenericId.GenericId<"classroomChannels">,
    action: ForumAction
  ) {
    const row = yield* Class;
    const channel = yield* (yield* DatabaseReader)
      .table(classroomChannelsTable)
      .get(channelId)
      .pipe(Effect.option);
    if (Option.isNone(channel) || channel.value.classId !== row._id) {
      return yield* missing(action);
    }
    return channel.value;
  }
);

/** Refuses a write into an archived channel, which stays readable and takes nothing new. */
export const refuseArchived = (
  channel: Pick<ClassroomChannelsDoc, "archivedAt">
) => (isArchived(channel) ? Effect.fail(new ChannelArchived()) : Effect.void);

/**
 * Refuses a write to a message or a discussion unless its channel takes one. A channel that was removed and whose
 * messages the sweep has not reached yet is a missing object.
 */
export const channelOpen = Effect.fn("classroom.forum.lookup.open")(function* (
  channelId: GenericId.GenericId<"classroomChannels">
) {
  const channel = yield* (yield* DatabaseReader)
    .table(classroomChannelsTable)
    .get(channelId)
    .pipe(Effect.option);
  if (Option.isNone(channel)) {
    return yield* missing("forum.post");
  }
  yield* refuseArchived(channel.value);
});

/** The message a call names, when it belongs to the class the check allowed. */
export const classMessage = Effect.fn("classroom.forum.lookup.message")(
  function* (
    messageId: GenericId.GenericId<"classroomMessages">,
    action: ForumAction
  ) {
    const row = yield* Class;
    const message = yield* (yield* DatabaseReader)
      .table(classroomMessagesTable)
      .get(messageId)
      .pipe(Effect.option);
    if (Option.isNone(message) || message.value.classId !== row._id) {
      return yield* missing(action);
    }
    return message.value;
  }
);

/** The discussion of the allowed class that holds `number`, refused as a missing object when it has none. */
export const classThread = Effect.fn("classroom.forum.lookup.thread")(
  function* (number: number, action: ForumAction) {
    const row = yield* Class;
    const thread = yield* (yield* DatabaseReader)
      .table(classroomThreadsTable)
      .index("by_classId_and_number", (query) =>
        query.eq("classId", row._id).eq("number", number)
      )
      .first()
      .pipe(Effect.orDie);
    if (Option.isNone(thread)) {
      return yield* missing(action);
    }
    return thread.value;
  }
);

/** The number the next discussion of the allowed class takes. */
export const nextThreadNumber = Effect.fn("classroom.forum.lookup.nextNumber")(
  function* () {
    const row = yield* Class;
    const last = yield* (yield* DatabaseReader)
      .table(classroomThreadsTable)
      .index(
        "by_classId_and_number",
        (query) => query.eq("classId", row._id),
        "desc"
      )
      .first()
      .pipe(Effect.orDie);
    return Option.match(last, {
      onNone: () => 1,
      onSome: (found) => found.number + 1,
    });
  }
);
