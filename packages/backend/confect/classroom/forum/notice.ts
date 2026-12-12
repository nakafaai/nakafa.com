import type { GenericId } from "@confect/core";
import type { ClassesDoc } from "@repo/backend/confect/_generated/docs";
import classroomInternal from "@repo/backend/confect/_generated/refs/classroom.server";
import notificationsInternal from "@repo/backend/confect/_generated/refs/notifications.server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import notificationsTable from "@repo/backend/confect/_generated/tables/notifications";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import { MentionRefused } from "@repo/backend/confect/classroom/forum/errors";
import type { Mention } from "@repo/backend/confect/classroom/forum/mention";
import { mentionedPeople } from "@repo/backend/confect/classroom/forum/mention";
import { managesForum } from "@repo/backend/confect/classroom/forum/policy";
import { mayIn, principalOf } from "@repo/backend/confect/classroom/roster";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import { queueMail } from "@repo/backend/confect/notifications/mail";
import { schedulePush } from "@repo/backend/confect/notifications/schedule";
import { Array as Arr, Duration, Effect, Option } from "effect";

/**
 * The mentions of a message, checked before it is written: each Person once, each
 * one an active Person who writes in the class now, everyone only from whoever
 * manages the class's forum, and Nina only in a school that turned her on (ADR 0025).
 * Any other mention refuses the message.
 * It answers the mentions as they are stored and the Persons they name.
 */
export const checkMentions = Effect.fn("classroom.forum.notice.check")(
  function* (row: ClassesDoc, mentions: readonly (typeof Mention.Type)[]) {
    const principal = yield* Member;
    const reader = yield* DatabaseReader;
    const everyone = Arr.some(
      mentions,
      (mention) => mention._tag === "everyone"
    );
    if (everyone && !(yield* managesForum(row))) {
      return yield* new MentionRefused();
    }
    const nina = Arr.some(mentions, (mention) => mention._tag === "nina");
    if (nina && !principal.tenant.policies.nina) {
      return yield* new MentionRefused();
    }
    const ids = Arr.dedupe(mentionedPeople(mentions));
    const people = yield* Effect.forEach(ids, (id) =>
      Effect.gen(function* () {
        const person = yield* reader
          .table(tenantPeopleTable)
          .get(id)
          .pipe(Effect.option);
        if (
          Option.isNone(person) ||
          person.value.tenantId !== row.tenantId ||
          person.value.status !== "active"
        ) {
          return yield* new MentionRefused();
        }
        const mentioned = yield* principalOf(person.value, principal.tenant);
        if (!(yield* mayIn("forum.post", row, mentioned))) {
          return yield* new MentionRefused();
        }
        return mentioned;
      })
    );
    return {
      everyone,
      nina,
      people,
      stored: [
        ...Arr.map(ids, (id) => ({ _tag: "person" as const, id })),
        ...(everyone ? [{ _tag: "everyone" as const }] : []),
        ...(nina ? [{ _tag: "nina" as const }] : []),
      ],
    };
  }
);

/**
 * Writes the inbox row of each Person a new message mentions, the sender left
 * out, in the transaction of the message, so a failed message leaves no row (ADR
 * 0027), and schedules each row's push. A mention of everyone schedules the
 * fan-out that writes the rest of the class in batches; Convex schedules both
 * only if the message commits.
 */
export const noticeMentions = Effect.fn("classroom.forum.notice.write")(
  function* (
    messageId: GenericId.GenericId<"classroomMessages">,
    row: ClassesDoc,
    createdAt: number,
    checked: Effect.Success<ReturnType<typeof checkMentions>>
  ) {
    const { person } = yield* Member;
    const writer = yield* DatabaseWriter;
    yield* Effect.forEach(
      Arr.filter(
        checked.people,
        (mentioned) => mentioned.person._id !== person._id
      ),
      (mentioned) =>
        Effect.gen(function* () {
          const notificationId = yield* writer
            .table(notificationsTable)
            .insert({
              changeType: "forum.mentioned",
              createdAt,
              messageId,
              recipientPersonId: mentioned.person._id,
              subject: { id: row._id, kind: "class" },
              tenantId: row.tenantId,
            })
            .pipe(Effect.orDie);
          yield* schedulePush(
            "forumMention",
            notificationId,
            mentioned.person,
            mentioned.grants,
            row.unitId
          );
          yield* queueMail(
            "forumMention",
            Arr.some(mentioned.grants, (grant) => grant.role.key === "student")
              ? "student"
              : "teacher",
            mentioned.person,
            row.unitId,
            Option.none()
          );
        }),
      { discard: true }
    );
    if (checked.nina) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        classroomInternal.forum.nina.reply,
        { messageId }
      );
    }
    if (checked.everyone) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        notificationsInternal.fanout.run,
        {
          cursor: null,
          phase: "students",
          source: { _tag: "mention", messageId },
        }
      );
    }
  }
);
