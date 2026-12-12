import type {
  ClassesDoc,
  TenantPeopleDoc,
} from "@repo/backend/confect/_generated/docs";
import { Id } from "@repo/backend/confect/_generated/id";
import emailsInternal from "@repo/backend/confect/_generated/refs/emails.server";
import notificationsInternal from "@repo/backend/confect/_generated/refs/notifications.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import classroomMessagesTable from "@repo/backend/confect/_generated/tables/classroomMessages";
import classroomPostsTable from "@repo/backend/confect/_generated/tables/classroomPosts";
import classroomTasksTable from "@repo/backend/confect/_generated/tables/classroomTasks";
import classTeachersTable from "@repo/backend/confect/_generated/tables/classTeachers";
import notificationsTable from "@repo/backend/confect/_generated/tables/notifications";
import tenantCohortMembersTable from "@repo/backend/confect/_generated/tables/tenantCohortMembers";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import { mentionedPeople } from "@repo/backend/confect/classroom/forum/mention";
import { mayIn, principalOf } from "@repo/backend/confect/classroom/roster";
import type { FanoutSource } from "@repo/backend/confect/notifications/fanout.spec";
import spec, {
  FanoutPhase,
} from "@repo/backend/confect/notifications/fanout.spec";
import { queueMail } from "@repo/backend/confect/notifications/mail";
import { schedulePush } from "@repo/backend/confect/notifications/schedule";
import {
  Array as Arr,
  Duration,
  Effect,
  Layer,
  Match,
  Option,
  Schema,
} from "effect";

/** Persons one run notifies, the batch of ADR 0027. */
const FANOUT_BATCH = 100;

/**
 * What a source tells its class: its class, its author, its time, the row fields
 * that name it, whether its author chose email, and the Persons it already
 * notified on its own.
 */
const Notice = Schema.Struct({
  authorId: Id("tenantPeople"),
  classId: Id("classes"),
  createdAt: Schema.Finite,
  email: Schema.Boolean,
  fields: Schema.Union([
    Schema.Struct({
      changeType: Schema.Literal("forum.mentioned"),
      messageId: Id("classroomMessages"),
    }),
    Schema.Struct({
      changeType: Schema.Literal("announcement.posted"),
      postId: Id("classroomPosts"),
    }),
    Schema.Struct({
      changeType: Schema.Literal("assignment.published"),
      taskId: Id("classroomTasks"),
    }),
  ]),
  named: Schema.Array(Id("tenantPeople")),
  only: Id("tenantPeople").pipe(Schema.Array, Schema.NullOr),
});

/** Where the next run of a fan-out starts: the phase, and the page of it. */
const NextRun = Schema.Struct({
  cursor: Schema.NullOr(Schema.String),
  phase: FanoutPhase,
});

/**
 * The notice a source makes: its class, its author, its time, the row fields that
 * name it, whether its author chose email for it, and the Persons it already
 * notified on its own (the Persons a message names). A source that no longer stands, such as a removed announcement, makes
 * none.
 */
const noticeOf = Effect.fn("notifications.fanout.notice")(function* (
  source: typeof FanoutSource.Type
) {
  const reader = yield* DatabaseReader;
  return yield* Match.valueTags(source, {
    mention: ({ messageId }) =>
      Effect.map(
        reader.table(classroomMessagesTable).get(messageId).pipe(Effect.option),
        Option.map((message): typeof Notice.Type => ({
          authorId: message.authorId,
          classId: message.classId,
          createdAt: message.createdAt,
          email: false,
          fields: { changeType: "forum.mentioned", messageId },
          named: mentionedPeople(message.mentions),
          only: null,
        }))
      ),
    post: ({ postId }) =>
      Effect.map(
        reader.table(classroomPostsTable).get(postId).pipe(Effect.option),
        Option.map((post): typeof Notice.Type => ({
          authorId: post.authorId,
          classId: post.classId,
          createdAt: post.createdAt,
          email: post.email,
          fields: { changeType: "announcement.posted", postId },
          named: [],
          only: null,
        }))
      ),
    task: ({ taskId }) =>
      Effect.map(
        reader.table(classroomTasksTable).get(taskId).pipe(Effect.option),
        Option.map((task): typeof Notice.Type => ({
          authorId: task.authorId,
          classId: task.classId,
          createdAt: task.createdAt,
          email: false,
          fields: { changeType: "assignment.published", taskId },
          named: [],
          only: task.targets ?? null,
        }))
      ),
  });
});

/** One page of a phase of the class roster: the Persons and where the next page starts. */
const rosterPage = Effect.fn("notifications.fanout.page")(function* (
  klass: ClassesDoc,
  phase: typeof FanoutPhase.Type,
  cursor: string | null
) {
  const reader = yield* DatabaseReader;
  const paginationOpts = { cursor, numItems: FANOUT_BATCH };
  if (phase === "students") {
    const page = yield* reader
      .table(tenantCohortMembersTable)
      .index("by_cohortId_and_personId", (query) =>
        query.eq("cohortId", klass.cohortId)
      )
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    return { ...page, people: Arr.map(page.page, (row) => row.personId) };
  }
  const page = yield* reader
    .table(classTeachersTable)
    .index("by_classId_and_personId", (query) => query.eq("classId", klass._id))
    .paginate(paginationOpts)
    .pipe(Effect.orDie);
  return { ...page, people: Arr.map(page.page, (row) => row.personId) };
});

/** The run after a page: the next page of the phase, the teachers once the students are done, or none at the end. */
const nextRun = (
  page: { readonly continueCursor: string; readonly isDone: boolean },
  phase: typeof FanoutPhase.Type
): Option.Option<typeof NextRun.Type> => {
  if (!page.isDone) {
    return Option.some({ cursor: page.continueCursor, phase });
  }
  return phase === "students"
    ? Option.some({ cursor: null, phase: "teachers" })
    : Option.none();
};

/** The kind of notice each fan-out tells, which says whose push it may send. */
const KIND_OF = {
  "announcement.posted": "classAnnouncement",
  "assignment.published": "taskPublished",
  "forum.mentioned": "forumMention",
} as const;

/** Queues a row's place in the daily digest: a mention of everyone and a new task go there, an announcement does not. */
const digestOf = Effect.fn("notifications.fanout.digest")(function* (
  notice: typeof Notice.Type,
  person: TenantPeopleDoc,
  phase: typeof FanoutPhase.Type,
  klass: ClassesDoc
) {
  const relation = phase === "students" ? "student" : "teacher";
  yield* Match.value(notice.fields.changeType).pipe(
    Match.when("forum.mentioned", () =>
      queueMail("forumMention", relation, person, klass.unitId, Option.none())
    ),
    Match.when("assignment.published", () =>
      queueMail("taskPublished", relation, person, klass.unitId, Option.none())
    ),
    Match.when("announcement.posted", () => Effect.void),
    Match.exhaustive
  );
});

/**
 * Writes one batch of a notice's rows: each Person of the page who reads the
 * class now, but the author and the Persons the source already notified, gets one
 * row at the notice's time, and its push is scheduled. When the author of an
 * announcement chose email, the batch's recipients get its notice email. The next run reads the next page, and the teachers
 * follow the students.
 */
const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("notifications.fanout.run")(function* ({ cursor, phase, source }) {
    const notice = yield* noticeOf(source);
    if (Option.isNone(notice)) {
      return null;
    }
    const reader = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const klass = yield* reader
      .table(classesTable)
      .get(notice.value.classId)
      .pipe(Effect.orDie);
    const tenant = yield* reader
      .table(tenantsTable)
      .get(klass.tenantId)
      .pipe(Effect.orDie);
    const page = yield* rosterPage(klass, phase, cursor);
    const notified = yield* Effect.forEach(
      Arr.filter(
        Arr.dedupe(page.people),
        (personId) =>
          personId !== notice.value.authorId &&
          !Arr.contains(notice.value.named, personId) &&
          (phase === "teachers" ||
            notice.value.only === null ||
            Arr.contains(notice.value.only, personId))
      ),
      (personId) =>
        Effect.gen(function* () {
          const person = yield* reader
            .table(tenantPeopleTable)
            .get(personId)
            .pipe(Effect.orDie);
          if (person.status !== "active") {
            return Option.none();
          }
          const principal = yield* principalOf(person, tenant);
          if (!(yield* mayIn("forum.read", klass, principal))) {
            return Option.none();
          }
          const notificationId = yield* writer
            .table(notificationsTable)
            .insert({
              ...notice.value.fields,
              createdAt: notice.value.createdAt,
              recipientPersonId: personId,
              subject: { id: klass._id, kind: "class" },
              tenantId: klass.tenantId,
            })
            .pipe(Effect.orDie);
          yield* schedulePush(
            KIND_OF[notice.value.fields.changeType],
            notificationId,
            person,
            principal.grants,
            klass.unitId
          );
          yield* digestOf(notice.value, person, phase, klass);
          return Option.some(personId);
        })
    );
    const recipients = Arr.getSomes(notified);
    if (
      notice.value.email &&
      source._tag === "post" &&
      Arr.isReadonlyArrayNonEmpty(recipients)
    ) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        emailsInternal.notice.internal.send,
        { postId: source.postId, recipients }
      );
    }
    const next = nextRun(page, phase);
    if (Option.isSome(next)) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        notificationsInternal.fanout.run,
        { ...next.value, source }
      );
    }
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
