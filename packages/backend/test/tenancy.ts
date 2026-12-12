import type { GenericId } from "@confect/core";
import type { RegisteredConvexFunction } from "@confect/server";
import resendTest from "@convex-dev/resend/test";
import workflowTest from "@convex-dev/workflow/test";
import refs from "@repo/backend/confect/_generated/refs";
import type databaseSchema from "@repo/backend/confect/_generated/schema";
import {
  DatabaseReader,
  DatabaseWriter,
  MutationCtx as MutationCtxService,
} from "@repo/backend/confect/_generated/services";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import tenantGrantsTable from "@repo/backend/confect/_generated/tables/tenantGrants";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { activeGrants } from "@repo/backend/confect/access/policy";
import type {
  BuiltinRole,
  GrantScope,
} from "@repo/backend/confect/access/schema";
import { systemActor } from "@repo/backend/confect/tenancy/actor";
import { createPerson } from "@repo/backend/confect/tenancy/create";
import type {
  Account,
  Email,
  InviteState,
  PersonStatus,
} from "@repo/backend/confect/tenancy/schema";
import { INVITE_TERM, PersonName } from "@repo/backend/confect/tenancy/schema";
import { TenantSlug } from "@repo/backend/confect/tenancy/slug";
import {
  createConvexTestWithAuth,
  seedAuthenticatedUser,
} from "@repo/backend/confect/test.helpers";
import { client, inMutation, internalClient } from "@repo/backend/test/client";
import { MASCOT } from "@repo/backend/test/mascot";
import { seedSchools } from "@repo/backend/test/school";
import {
  Array as Arr,
  DateTime,
  Duration,
  Effect,
  Exit,
  Result,
  Schema,
  Struct,
} from "effect";

export const TENANCY_NOW = DateTime.toEpochMillis(
  DateTime.makeUnsafe("2026-10-01T08:00:00Z")
);

/**
 * The instant of a mutation under test: a minute after the setup that ran at
 * `setUpAt`, plus `seconds`. convex-test pins each mutation's clock at or after
 * the commit before it, as the Convex backend does, so setup that commits at
 * the frozen instant moves the next mutation past it. A test that reads a
 * mutation's time runs it at an instant of its own, after the setup.
 */
export const actedAt = (seconds = 0, setUpAt = TENANCY_NOW) =>
  setUpAt +
  Duration.minutes(1).pipe(
    Duration.sum(Duration.seconds(seconds)),
    Duration.toMillis
  );

export const slugOf = Schema.decodeSync(TenantSlug);

/** The defect an exit died with, as text, so a test can name the wiring fault it expects. */
export const defectOf = <A, E>(exit: Exit.Exit<A, E>) =>
  Exit.findDefect(exit).pipe(
    Result.map(String),
    Result.getOrElse(() => "no defect")
  );

/**
 * The principal `RequireMember` provides for one seeded Person: its tenant,
 * the Person, and the Person's active grants.
 */
export const principal = Effect.fn("test.tenancy.principal")(function* (
  personId: GenericId.GenericId<"tenantPeople">
) {
  const reader = yield* DatabaseReader;
  const person = yield* reader
    .table(tenantPeopleTable)
    .get(personId)
    .pipe(Effect.orDie);
  return {
    grants: yield* activeGrants(personId),
    person,
    tenant: yield* reader
      .table(tenantsTable)
      .get(person.tenantId)
      .pipe(Effect.orDie),
  };
});

/**
 * Adds a Person to a tenant and an invite that names this address. By default
 * the Person is active and unclaimed and the invite is pending; a test passes
 * the account, the invite state, or the Person's status it needs instead.
 */
export const invitePerson = Effect.fn("test.tenancy.invitePerson")(function* (
  tenantId: GenericId.GenericId<"tenants">,
  address: typeof Email.Type,
  state: {
    account?: typeof Account.Type;
    invite?: typeof InviteState.Type;
    person?: typeof PersonStatus.Type;
  } = {}
) {
  const writer = yield* DatabaseWriter;
  const personId = yield* writer.table(tenantPeopleTable).insert({
    account: state.account ?? { state: "unclaimed" },
    kind: "member",
    name: "Invited Person",
    status: state.person ?? "active",
    tenantId,
  });
  const inviteId = yield* writer.table(tenantInvitesTable).insert({
    channel: { email: address, kind: "email" },
    expiresAt: TENANCY_NOW + Duration.toMillis(INVITE_TERM),
    personId,
    state: state.invite ?? { status: "pending" },
    tenantId,
  });
  return { inviteId, personId };
});

/**
 * Adds claimed active members to one school, each with an account of its own, so
 * the school holds more active Persons than one page of a list reads.
 */
export const claimedMembers = Effect.fn("test.tenancy.claimedMembers")(
  function* (tenantId: GenericId.GenericId<"tenants">, count: number) {
    const writer = yield* DatabaseWriter;
    yield* Effect.forEach(
      Arr.makeBy(count, (index) => index),
      (index) =>
        Effect.gen(function* () {
          const userId = yield* writer.table(usersTable).insert({
            credits: 0,
            creditsResetAt: 0,
            email: `member-${index}@example.com`,
            mascot: MASCOT,
            name: `Member ${index}`,
            plan: "free",
          });
          yield* writer.table(tenantPeopleTable).insert({
            account: {
              claimedAt: TENANCY_NOW,
              method: "invite",
              state: "claimed",
              userId,
            },
            kind: "member",
            name: `Member ${index}`,
            status: "active",
            tenantId,
          });
        }),
      { discard: true }
    );
  }
);

/** Gives one Person a standing grant of one role over a scope, as the school's roster and Admin do. */
export const grantRole = Effect.fn("test.tenancy.grantRole")(function* (
  tenantId: GenericId.GenericId<"tenants">,
  personId: GenericId.GenericId<"tenantPeople">,
  role: BuiltinRole,
  scope: GrantScope
) {
  yield* (yield* DatabaseWriter).table(tenantGrantsTable).insert({
    grantedBy: { kind: "system" },
    personId,
    role: { key: role, kind: "builtin" },
    scope,
    status: "active",
    tenantId,
    term: { kind: "standing" },
  });
});

/** Every journal entry, oldest first. */
export const journal = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(journalEntriesTable).index("by_creation_time").take(50)
);

/** Marks a tenant suspended, the way an operator does. */
export const suspend = Effect.fn("test.tenancy.suspend")(function* (
  tenantId: GenericId.GenericId<"tenants">
) {
  yield* (yield* DatabaseWriter)
    .table(tenantsTable)
    .patch(tenantId, { status: "suspended" });
});

/** The functions that earlier writes scheduled, as the system table lists them. */
export const scheduledJobs = Effect.gen(function* () {
  const ctx = yield* MutationCtxService;
  return yield* Effect.promise(() =>
    ctx.db.system.query("_scheduled_functions").collect()
  );
});

/**
 * Seeds the tenancy fixture and returns a typed client per seeded account. The
 * workflow and mail components are registered, because opening a tenant starts
 * the delivery of its invitation email.
 */
export const tenancyFixture = Effect.gen(function* () {
  const t = createConvexTestWithAuth();
  resendTest.register(t);
  workflowTest.register(t);
  const seeded = yield* Effect.promise(() =>
    t.mutation(inMutation((ctx) => seedSchools(ctx, TENANCY_NOW)))
  );
  return Struct.assign(seeded, {
    /**
     * Seeds one more account that holds this address, and a client signed in
     * as it. Every account's address is one Google verified, since Convex Auth
     * makes no account from an unverified one (`auth/account`).
     */
    account: (suffix: string, email: string) =>
      Effect.promise(async () => {
        const account = await t.mutation((ctx) =>
          seedAuthenticatedUser(ctx, {
            email,
            now: TENANCY_NOW,
            suffix,
          })
        );
        return Struct.assign(account, {
          client: client(t.withIdentity({ subject: account.sessionId })),
        });
      }),
    anonymous: client(t),
    /** Sends one HTTP request to the auth router, as a browser or a client would. */
    fetch: (path: string, init?: RequestInit) => t.fetch(path, init),
    /** Sends one HTTP request with the verified token of one account, as an agent of theirs would. */
    fetchAs: (
      account: keyof typeof seeded.users,
      path: string,
      init?: RequestInit
    ) =>
      t
        .withIdentity({ subject: seeded.users[account].sessionId })
        .fetch(path, init),
    /** Runs the scheduled functions whose time has come. */
    finishScheduled: () =>
      Effect.promise(() => t.finishAllScheduledFunctions(vi.runAllTimers)),
    /**
     * Advances the fake clock by `ms`, then waits for the scheduled functions that came due in
     * that time. A job due later stays pending, so a test can run one job and keep another.
     */
    advanceScheduled: (ms: number) =>
      Effect.promise(async () => {
        vi.advanceTimersByTime(ms);
        await t.finishInProgressScheduledFunctions();
      }),
    /** A client signed in as any session the test made: an access token's subject is its session. */
    signedIn: (sessionId: string) =>
      client(t.withIdentity({ subject: sessionId })),
    as: (account: keyof typeof seeded.users) =>
      client(t.withIdentity({ subject: seeded.users[account].sessionId })),
    /** Calls internal functions the way the platform and `convex run` do, with no identity. */
    internal: internalClient(t),
    /** Runs a Confect program against the fixture's database, outside any function. */
    run: <A, E>(
      program: Effect.Effect<
        A,
        E,
        RegisteredConvexFunction.MutationServices<typeof databaseSchema>
      >
    ) => Effect.promise(() => t.run(inMutation(() => program))),
    /** The convex-test instance, for the storage helpers of `logo.ts`. */
    convex: t,
  });
});

/** Adds one unclaimed, active member Person to the school `nf`, as the system does, and returns its ID. */
export const newPerson = Effect.fn("test.tenancy.newPerson")(function* (
  fixture: Effect.Success<typeof tenancyFixture>,
  name: string
) {
  const personName = yield* Schema.decodeEffect(PersonName)(name);
  const person = yield* fixture.run(
    createPerson(systemActor, fixture.tenants.nf, personName)
  );
  return person._id;
});

/**
 * Opens a period of the other school with one cohort in it, as that school's Owner, and
 * returns the cohort. The school `nf` reads it as a row of another school.
 */
export const foreignCohort = Effect.fn("test.tenancy.foreignCohort")(function* (
  fixture: Effect.Success<typeof tenancyFixture>
) {
  const other = slugOf("other");
  const period = yield* fixture
    .as("otherOwner")
    .mutation(refs.public.tenancy.periods.create, {
      end: "2026-12-19",
      name: "Ganjil",
      slug: other,
      start: "2026-07-13",
      unitId: fixture.units.sd,
    });
  return yield* fixture
    .as("otherOwner")
    .mutation(refs.public.tenancy.cohorts.create, {
      grade: 1,
      name: "7A",
      periodId: period.id,
      slug: other,
    });
});
