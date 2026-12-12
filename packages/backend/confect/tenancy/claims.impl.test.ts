import type { GenericId } from "@confect/core";
import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import googleAccountsTable from "@repo/backend/confect/_generated/tables/googleAccounts";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { loginAddress } from "@repo/backend/confect/identity/address";
import { CLAIM_PAGE_SIZE } from "@repo/backend/confect/tenancy/claims";
import { NEW_TENANT_POLICIES } from "@repo/backend/confect/tenancy/policy";
import type { Account } from "@repo/backend/confect/tenancy/schema";
import { Email, INVITE_TERM } from "@repo/backend/confect/tenancy/schema";
import {
  actedAt,
  invitePerson,
  scheduledJobs,
  slugOf,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Duration, Effect, Schema } from "effect";

const NOW = Date.UTC(2026, 9, 13, 9, 0, 0);
const address = Schema.decodeSync(Email)("guru@harapan.example.test");
const other = Schema.decodeSync(Email)("lain@harapan.example.test");
const run = refs.internal.tenancy.claims.run;
const viewer = refs.public.tenancy.viewer.get;
const nf = slugOf("nf");

/** Limits a tenant to the addresses on these email domains, the way its Owner does. */
const admitOnly = (
  tenantId: GenericId.GenericId<"tenants">,
  emailDomains: readonly string[]
) =>
  Effect.flatMap(DatabaseWriter, (writer) =>
    writer.table(tenantsTable).patch(tenantId, {
      policies: { ...NEW_TENANT_POLICIES, emailDomains },
    })
  );

/** Fake timers keep every scheduled run from starting before the test starts it. */
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

/** The person, the invite, and the journal after a run. */
const stored = (
  personId: GenericId.GenericId<"tenantPeople">,
  inviteId: GenericId.GenericId<"tenantInvites">
) =>
  Effect.gen(function* () {
    const reader = yield* DatabaseReader;
    return {
      entries: yield* reader
        .table(journalEntriesTable)
        .index("by_creation_time")
        .take(50),
      invite: yield* reader.table(tenantInvitesTable).get(inviteId),
      person: yield* reader.table(tenantPeopleTable).get(personId),
    };
  });

/** The pending invite is untouched: the Person is unclaimed and nothing was recorded. */
const untouched = (after: Effect.Success<ReturnType<typeof stored>>) => {
  expect(after.person.account).toEqual({ state: "unclaimed" });
  expect(after.invite.state).toEqual({ status: "pending" });
  expect(after.entries).toEqual([]);
};

/** An account's Google identity and its invite's state at a school that lists harapan.example.test. */
const HOSTED_DOMAIN_CASES = [
  [address, { subject: "g1" }, "pending"],
  [other, { hostedDomain: "harapan.example.test", subject: "g2" }, "accepted"],
] as const;

describe("tenancy/claims run", () => {
  it.effect(
    "binds the invited Person to the account that verified the address and accepts the invite",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const account = yield* fixture.account("guru", address);
        const { inviteId, personId } = yield* fixture.run(
          invitePerson(fixture.tenants.nf, address)
        );
        const before = yield* account.client
          .query(viewer, { slug: nf })
          .pipe(Effect.flip);
        vi.setSystemTime(actedAt(0, NOW));
        yield* fixture.internal.mutation(run, {
          cursor: null,
          userId: account.userId,
        });
        const after = yield* fixture.run(stored(personId, inviteId));
        const view = yield* account.client.query(viewer, { slug: nf });
        expect(before).toMatchObject({ _tag: "NotMember" });
        expect(after.person.account).toEqual({
          claimedAt: actedAt(0, NOW),
          method: "invite",
          state: "claimed",
          userId: account.userId,
        });
        expect(after.invite.state).toEqual({
          at: actedAt(0, NOW),
          status: "accepted",
          userId: account.userId,
        });
        expect(after.entries).toMatchObject([
          {
            actor: { kind: "system" },
            change: { method: "invite", type: "person.claimed" },
            owner: { kind: "tenant", tenantId: fixture.tenants.nf },
            subject: { id: personId, kind: "person" },
          },
        ]);
        expect(view.person).toMatchObject({ id: personId, kind: "member" });
      })
  );

  it.effect("claims once, however often it runs", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      const after = yield* fixture.run(stored(personId, inviteId));
      expect(after.entries).toHaveLength(1);
    })
  );

  it.effect("never claims an invite that names another address", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, other)
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      untouched(yield* fixture.run(stored(personId, inviteId)));
    })
  );

  it.effect("never claims an invite that was revoked", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address, {
          invite: { at: 1, status: "revoked" },
        })
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      const after = yield* fixture.run(
        Effect.flatMap(DatabaseReader, (reader) =>
          reader.table(tenantPeopleTable).get(personId)
        )
      );
      expect(after.account).toEqual({ state: "unclaimed" });
    })
  );

  it.effect("never claims a Person who is no longer active", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address, { person: "removed" })
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      const after = yield* fixture.run(stored(personId, inviteId));
      expect(after.person.account).toEqual({ state: "unclaimed" });
      expect(after.invite.state).toEqual({ status: "pending" });
      expect(after.entries).toEqual([]);
    })
  );

  it.effect("never claims an invite while its organisation is suspended", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer
            .table(tenantsTable)
            .patch(fixture.tenants.nf, { status: "suspended" })
        )
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      const after = yield* fixture.run(stored(personId, inviteId));
      expect(after.person.account).toEqual({ state: "unclaimed" });
      expect(after.invite.state).toEqual({ status: "pending" });
      expect(after.entries).toEqual([]);
    })
  );

  it.effect(
    "keeps a claimed Person with the first account that claimed it",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const first = yield* fixture.account("first", other);
        const second = yield* fixture.account("second", address);
        const claimed: typeof Account.Type = {
          claimedAt: 1,
          method: "invite",
          state: "claimed",
          userId: first.userId,
        };
        const { personId } = yield* fixture.run(
          invitePerson(fixture.tenants.nf, other, {
            account: claimed,
            invite: { at: 1, status: "accepted", userId: first.userId },
          })
        );
        const reinvite = yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(tenantInvitesTable).insert({
              channel: { email: address, kind: "email" },
              expiresAt: NOW + Duration.toMillis(INVITE_TERM),
              personId,
              state: { status: "pending" },
              tenantId: fixture.tenants.nf,
            })
          )
        );
        yield* fixture.internal.mutation(run, {
          cursor: null,
          userId: second.userId,
        });
        const after = yield* fixture.run(stored(personId, reinvite));
        expect(after.person.account).toEqual(claimed);
        expect(after.invite.state).toEqual({ status: "pending" });
        expect(after.entries).toEqual([]);
      })
  );

  it.effect("gives an account one Person in a tenant", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      yield* fixture.run(
        invitePerson(fixture.tenants.nf, other, {
          account: {
            claimedAt: 1,
            method: "invite",
            state: "claimed",
            userId: account.userId,
          },
          invite: { at: 1, status: "accepted", userId: account.userId },
        })
      );
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      untouched(yield* fixture.run(stored(personId, inviteId)));
    })
  );

  it.effect("claims the invites of every organisation, a page at a time", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const people = yield* fixture.run(
        Effect.forEach(Arr.range(1, CLAIM_PAGE_SIZE + 1), (index) =>
          Effect.gen(function* () {
            const tenantId = yield* Effect.flatMap(DatabaseWriter, (writer) =>
              writer.table(tenantsTable).insert({
                country: "ID",
                currency: "IDR",
                kind: "school",
                name: `Sekolah ${index}`,
                policies: NEW_TENANT_POLICIES,
                slug: slugOf(`sekolah-${index}`),
                status: "active",
              })
            );
            return (yield* invitePerson(tenantId, address)).personId;
          })
        )
      );
      const claimedPeople = Effect.flatMap(DatabaseReader, (reader) =>
        Effect.forEach(people, (id) => reader.table(tenantPeopleTable).get(id))
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      const firstPage = Arr.filter(
        yield* fixture.run(claimedPeople),
        (person) => person.account.state === "claimed"
      );
      const next = Arr.filter(
        yield* fixture.run(scheduledJobs),
        (job) => job.name === "tenancy/claims:run"
      );
      expect(firstPage).toHaveLength(CLAIM_PAGE_SIZE);
      expect(next).toHaveLength(1);
      yield* fixture.internal.mutation(run, {
        cursor: next[0]?.args[0].cursor,
        userId: account.userId,
      });
      const secondPage = Arr.filter(
        yield* fixture.run(claimedPeople),
        (person) => person.account.state === "claimed"
      );
      expect(secondPage).toHaveLength(CLAIM_PAGE_SIZE + 1);
    })
  );

  it.effect("claims nothing for an account that is being deleted", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer.table(usersTable).patch(account.userId, { deletedAt: NOW })
        )
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      untouched(yield* fixture.run(stored(personId, inviteId)));
    })
  );

  it.effect("claims nothing for an account that no longer exists", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer.table(usersTable).delete(account.userId)
        )
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      untouched(yield* fixture.run(stored(personId, inviteId)));
    })
  );

  it.effect("claims nothing for an account whose row is gone", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      const account = yield* fixture.account("guru", address);
      const { inviteId, personId } = yield* fixture.run(
        invitePerson(fixture.tenants.nf, address)
      );
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer.table(usersTable).delete(account.userId)
        )
      );
      yield* fixture.internal.mutation(run, {
        cursor: null,
        userId: account.userId,
      });
      untouched(yield* fixture.run(stored(personId, inviteId)));
    })
  );

  it.effect(
    "claims nothing for a school account, whose placeholder address has no mailbox",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const placeholder = loginAddress(
          "0f8fad5b-d9cb-4691-a165-8c45a5d2a1e1"
        );
        const account = yield* fixture.account("siswa", placeholder);
        const { inviteId, personId } = yield* fixture.run(
          invitePerson(fixture.tenants.nf, address)
        );
        // Even an invite that names the placeholder is never claimed by it.
        yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(tenantInvitesTable).patch(inviteId, {
              channel: {
                email: Schema.decodeSync(Email)(placeholder),
                kind: "email",
              },
            })
          )
        );
        yield* fixture.internal.mutation(run, {
          cursor: null,
          userId: account.userId,
        });
        untouched(yield* fixture.run(stored(personId, inviteId)));
      })
  );

  it.effect(
    "leaves an invite pending when the tenant's email domains do not include the address, and judges each tenant by its own domains",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const account = yield* fixture.account("guru", address);
        yield* fixture.run(admitOnly(fixture.tenants.nf, ["belajar.id"]));
        const closed = yield* fixture.run(
          invitePerson(fixture.tenants.nf, address)
        );
        const open = yield* fixture.run(
          invitePerson(fixture.tenants.other, address)
        );
        yield* fixture.internal.mutation(run, {
          cursor: null,
          userId: account.userId,
        });
        const afterClosed = yield* fixture.run(
          stored(closed.personId, closed.inviteId)
        );
        const afterOpen = yield* fixture.run(
          stored(open.personId, open.inviteId)
        );
        expect(afterClosed.person.account).toEqual({ state: "unclaimed" });
        expect(afterClosed.invite.state).toEqual({ status: "pending" });
        expect(afterOpen.person.account).toMatchObject({
          state: "claimed",
          userId: account.userId,
        });
        expect(afterOpen.entries).toMatchObject([
          { change: { type: "person.claimed" } },
        ]);
        expect(afterOpen.entries).toHaveLength(1);
      })
  );

  it.effect(
    "claims an invite on the tenant's email domains only for Google Workspace sign-ins on them",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* fixture.run(
          admitOnly(fixture.tenants.nf, ["harapan.example.test"])
        );
        for (const [email, identity, status] of HOSTED_DOMAIN_CASES) {
          const account = yield* fixture.account(email, email);
          yield* fixture.run(
            Effect.flatMap(DatabaseWriter, (writer) =>
              writer
                .table(googleAccountsTable)
                .insert({ ...identity, userId: account.userId })
            )
          );
          const invite = yield* fixture.run(
            invitePerson(fixture.tenants.nf, email)
          );
          yield* fixture.internal.mutation(run, {
            cursor: null,
            userId: account.userId,
          });
          const after = yield* fixture.run(
            stored(invite.personId, invite.inviteId)
          );
          expect([email, after.invite.state.status]).toEqual([email, status]);
        }
      })
  );
});
