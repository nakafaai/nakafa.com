import type { GenericId } from "@confect/core";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import journalCursorsTable from "@repo/backend/confect/_generated/tables/journalCursors";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import notificationsTable from "@repo/backend/confect/_generated/tables/notifications";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import { noteInvite } from "@repo/backend/confect/notifications/inbox";
import {
  AccountChange,
  isSchoolRow,
} from "@repo/backend/confect/notifications/schema";
import { NEW_TENANT_POLICIES } from "@repo/backend/confect/tenancy/policy";
import { Email } from "@repo/backend/confect/tenancy/schema";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import {
  invitePerson,
  journal,
  scheduledJobs,
  slugOf,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect, Option, Schema } from "effect";

/** The instant the inbox fixtures start from, in fake time. */
export const NOW = Date.UTC(2026, 9, 14, 9, 0, 0);
export const nf = slugOf("nf");
const other = slugOf("other");
const { invite } = refs.public.tenancy.invites;
const consume = refs.internal.notifications.consume.run;

export type Fixture = Effect.Success<typeof tenancyFixture>;
export type PersonId = GenericId.GenericId<"tenantPeople">;
type UserId = GenericId.GenericId<"users">;
type TenantId = GenericId.GenericId<"tenants">;

const address = (value: string) => Schema.decodeSync(Email)(value);

/** Adds an unclaimed, active Person to a school. */
export const addPerson = Effect.fn("test.inbox.addPerson")(
  (fixture: Fixture, tenantId: TenantId, name: string) =>
    fixture.run(
      Effect.flatMap(DatabaseWriter, (writer) =>
        writer.table(tenantPeopleTable).insert({
          account: { state: "unclaimed" },
          kind: "member",
          name,
          status: "active",
          tenantId,
        })
      )
    )
);

/** Adds an active school of its own, with its own address, and returns its ID. */
const addSchool = Effect.fn("test.inbox.addSchool")(
  (fixture: Fixture, index: number) =>
    fixture.run(
      Effect.flatMap(DatabaseWriter, (writer) =>
        writer.table(tenantsTable).insert({
          country: "ID",
          currency: "IDR",
          kind: "school",
          name: `Sekolah ${index}`,
          policies: NEW_TENANT_POLICIES,
          slug: slugOf(`sekolah-${index}`),
          status: "active",
        })
      )
    )
);

/** Invites a Person as the Admin of `nf` or the Owner of `other`. */
export const inviteAt = Effect.fn("test.inbox.inviteAt")(
  (
    fixture: Fixture,
    school: "nf" | "other",
    personId: PersonId,
    mail: string
  ) =>
    fixture.as(school === "nf" ? "admin" : "otherOwner").mutation(invite, {
      email: address(mail),
      locale: "id",
      personId,
      slug: school === "nf" ? nf : other,
    })
);

/**
 * Gives a Person to an account, as a claim does: the Person names the account,
 * and the Person's pending invite, when it has one, is accepted by it.
 */
export const claim = Effect.fn("test.inbox.claim")(
  (fixture: Fixture, personId: PersonId, userId: UserId) =>
    fixture.run(
      Effect.gen(function* () {
        const reader = yield* DatabaseReader;
        const writer = yield* DatabaseWriter;
        const pending = yield* reader
          .table(tenantInvitesTable)
          .index("by_personId_and_state_status", (query) =>
            query.eq("personId", personId).eq("state.status", "pending")
          )
          .first()
          .pipe(Effect.orDie);
        yield* Option.match(pending, {
          onNone: () => Effect.void,
          onSome: (invite) =>
            writer.table(tenantInvitesTable).patch(invite._id, {
              state: { at: NOW, status: "accepted", userId },
            }),
        });
        return yield* writer.table(tenantPeopleTable).patch(personId, {
          account: {
            claimedAt: NOW,
            method: "invite",
            state: "claimed",
            userId,
          },
        });
      })
    )
);

/**
 * Adds `count` schools, each with one Person that the account claims. An account
 * holds at most one Person in a school, because a claim refuses a second one, so
 * every Person gets a school of its own. The inbox bound counts schools.
 */
export const claimedPersons = Effect.fn("test.inbox.claimedPersons")(function* (
  fixture: Fixture,
  userId: UserId,
  count: number
) {
  const persons = yield* Effect.forEach(
    Arr.makeBy(count, (index) => index),
    (index) =>
      addSchool(fixture, index).pipe(
        Effect.flatMap((tenantId) =>
          addPerson(fixture, tenantId, `Orang ${index}`)
        )
      ),
    { concurrency: 1 }
  );
  yield* Effect.forEach(
    persons,
    (personId) => claim(fixture, personId, userId),
    {
      discard: true,
    }
  );
  return persons;
});

/** Runs the inbox consumer of one school to its end. */
export const consumeSchool = Effect.fn("test.inbox.consumeSchool")(
  (fixture: Fixture, tenantId: TenantId) =>
    fixture.internal.mutation(consume, { tenantId })
);

/** Every row of the inbox, oldest first, as the table stores it. */
export const storedRows = Effect.fn("test.inbox.storedRows")(
  (fixture: Fixture) =>
    fixture.run(
      Effect.flatMap(DatabaseReader, (reader) =>
        reader.table(notificationsTable).index("by_creation_time").take(200)
      ).pipe(Effect.map(Arr.filter(isSchoolRow)))
    )
);

/** The rows of an inbox page that a school holds, which is every row of a school's test. */
export const schoolViews = <Row extends { readonly changeType: string }>(
  rows: readonly Row[]
) =>
  Arr.filter(
    rows,
    (
      row
    ): row is Exclude<
      Row,
      { readonly changeType: "comment.replied" | "tryout.reminder" }
    > => !Schema.is(AccountChange)(row.changeType)
  );

/** Every journal cursor of the inbox, oldest first. */
export const cursors = Effect.fn("test.inbox.cursors")((fixture: Fixture) =>
  fixture.run(
    Effect.flatMap(DatabaseReader, (reader) =>
      reader.table(journalCursorsTable).index("by_creation_time").take(50)
    )
  )
);

/** The name of the inbox consumer's run, as the scheduler lists it. */
const CONSUME_RUN = "notifications/consume:run";

/** The scheduled runs of the inbox consumer, as the system table lists them, oldest first. */
export const inboxRuns = Effect.fn("test.inbox.inboxRuns")((fixture: Fixture) =>
  fixture
    .run(scheduledJobs)
    .pipe(
      Effect.map((jobs) => Arr.filter(jobs, (job) => job.name === CONSUME_RUN))
    )
);

/**
 * Writes one invitation of the school, with its journal entry, as the invite mutation
 * does, and returns the entry's ID. The entry is written without a cursor run.
 */
export const invitedEntry = Effect.fn("test.inbox.invitedEntry")(
  (fixture: Fixture, index: number) =>
    fixture.run(
      Effect.gen(function* () {
        const mail = yield* Schema.decodeEffect(Email)(
          `orang${index}@harapan.example.test`
        );
        const { inviteId, personId } = yield* invitePerson(
          fixture.tenants.nf,
          mail
        );
        return yield* (yield* DatabaseWriter)
          .table(journalEntriesTable)
          .insert({
            actor: { kind: "system" },
            change: { invite: inviteId, type: "person.invited" },
            owner: { kind: "tenant", tenantId: fixture.tenants.nf },
            subject: { id: personId, kind: "person" },
          });
      })
    )
);

/**
 * Writes `count` invitations of the school as their invite mutations do: each entry, then its
 * cursor mark and its run. All of them fall inside one window.
 */
export const burstOf = Effect.fn("test.inbox.burstOf")(function* (
  fixture: Fixture,
  count: number
) {
  yield* Effect.forEach(
    Arr.makeBy(count, (index) => index),
    (index) =>
      Effect.gen(function* () {
        const entry = yield* invitedEntry(fixture, index);
        yield* fixture.run(noteInvite(fixture.tenants.nf, entry));
      }),
    { discard: true }
  );
});

/**
 * Inserts inbox rows for one Person straight into the table. An invite of the
 * fixture's unclaimed Person first makes the journal entry the rows refer to.
 */
export const insertRows = Effect.fn("test.inbox.insertRows")(function* (
  fixture: Fixture,
  personId: PersonId,
  tenantId: TenantId,
  count: number
) {
  const made = yield* inviteAt(
    fixture,
    "nf",
    fixture.invited,
    "satu@harapan.example.test"
  );
  const [entry] = yield* fixture.run(journal);
  if (entry === undefined) {
    return yield* Effect.die("The invite must have written a journal entry.");
  }
  yield* fixture.run(
    Effect.flatMap(DatabaseWriter, (writer) =>
      Effect.forEach(
        Arr.makeBy(count, (index) => index),
        (index) =>
          writer.table(notificationsTable).insert({
            changeType: "person.invited",
            createdAt: NOW - index,
            inviteId: made.id,
            journalEntryId: entry._id,
            recipientPersonId: personId,
            subject: { id: personId, kind: "person" },
            tenantId,
          }),
        { discard: true }
      )
    )
  );
});
