import type { GenericId } from "@confect/core";
import { describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import integrationClientsTable from "@repo/backend/confect/_generated/tables/integrationClients";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import operatorsTable from "@repo/backend/confect/_generated/tables/operators";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import type { TenantActor } from "@repo/backend/confect/journal/schema";
import { ChangeView, SubjectView } from "@repo/backend/confect/journal/schema";
import type { Contract } from "@repo/backend/confect/tenancy/contract";
import {
  slugOf,
  TENANCY_NOW,
  tenancyFixture,
} from "@repo/backend/test/tenancy";
import { Array as Arr, Effect, Exit, Option, Schema } from "effect";

const nf = slugOf("nf");
const contract: typeof Contract.Type = {
  contentLicense: "1.0",
  dpaVersion: "2026-10",
  modules: ["classes"],
  plan: "tenant",
};
const audit = refs.public.journal.audit.list;
const actors = refs.public.journal.audit.actors;
const page = (numItems: number) => ({
  paginationOpts: { cursor: null, numItems },
  slug: nf,
});

/** Inserts `count` provisioning entries for one tenant the way an authority files them. */
const provisioned = Effect.fn("test.audit.provisioned")(function* (
  tenantId: GenericId.GenericId<"tenants">,
  count: number,
  actor: typeof TenantActor.Type
) {
  const writer = yield* DatabaseWriter;
  return yield* Effect.forEach(Arr.range(1, count), () =>
    writer.table(journalEntriesTable).insert({
      actor,
      change: { contract, type: "tenant.provisioned" },
      owner: { kind: "tenant", tenantId },
      subject: { id: tenantId, kind: "tenant" },
    })
  );
});

describe("journal/audit list", () => {
  it.effect(
    "shows an operator's change as Nakafa staff and an integration client's as the school API, without either one's identity",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const operatorId = yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(operatorsTable).insert({
              changedAt: 0,
              grantedAt: 0,
              status: "active",
              userId: fixture.users.stranger.userId,
            })
          )
        );
        const clientId = yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(integrationClientsTable).insert({
              actions: ["person.view"],
              name: "Sinkron Harapan",
              revokedAt: null,
              rotatedAt: TENANCY_NOW,
              scope: { kind: "tenant" },
              secretHash: "0".repeat(64),
              status: "active",
              tenantId: fixture.tenants.nf,
            })
          )
        );
        yield* fixture.run(
          provisioned(fixture.tenants.nf, 1, {
            id: operatorId,
            kind: "operator",
          })
        );
        yield* fixture.run(
          provisioned(fixture.tenants.nf, 1, { id: clientId, kind: "client" })
        );
        const result = yield* fixture.as("auditor").query(audit, page(10));
        expect(Arr.map(result.page, (entry) => entry.actor)).toEqual([
          { kind: "client" },
          { kind: "operator" },
        ]);
      })
  );

  it.effect(
    "shows the member tenant's changes newest first with Person names",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* fixture.run(
          provisioned(fixture.tenants.other, 2, { kind: "system" })
        );
        yield* fixture.run(
          provisioned(fixture.tenants.nf, 1, { kind: "system" })
        );
        const owner = fixture.as("owner");
        const grantId = yield* owner.mutation(
          refs.public.access.grants.assign,
          {
            personId: fixture.people.student.personId,
            role: "proctor",
            scope: { kind: "tenant" },
            slug: nf,
          }
        );
        yield* owner.mutation(refs.public.access.grants.revoke, {
          grantId,
          slug: nf,
        });
        const result = yield* owner.query(audit, page(10));
        const actor = {
          id: fixture.people.owner.personId,
          kind: "person",
          name: "Owner",
        };
        const subject = { id: fixture.people.student.personId, kind: "person" };
        const tenant = { id: fixture.tenants.nf, kind: "tenant" };
        expect(result.page).toMatchObject([
          {
            actor,
            change: { grant: grantId, reason: "revoked", type: "grant.ended" },
            subject,
            subjectName: Option.some("Student"),
          },
          {
            actor,
            change: { grant: grantId, type: "grant.created" },
            subject,
            subjectName: Option.some("Student"),
          },
          {
            actor: { kind: "system" },
            change: { type: "tenant.provisioned" },
            subject: tenant,
            subjectName: Option.none(),
          },
        ]);
        expect(result.isDone).toBe(true);
      })
  );

  it.effect("reads at most 100 entries per page", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      yield* fixture.run(
        provisioned(fixture.tenants.nf, 101, { kind: "system" })
      );
      const result = yield* fixture.as("auditor").query(audit, page(500));
      expect(result.page).toHaveLength(100);
      expect(result.isDone).toBe(false);
    })
  );

  it.effect(
    "keeps the log from teachers, unit-scoped principals, and other tenants",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const denials = yield* Effect.forEach(
          ["teacher", "principal", "otherOwner"] as const,
          (account) =>
            fixture.as(account).query(audit, page(10)).pipe(Effect.flip)
        );
        expect(denials).toMatchObject([
          { _tag: "AccessDenied", action: "audit.view", reason: "role" },
          { _tag: "AccessDenied", action: "audit.view", reason: "role" },
          { _tag: "NotMember" },
        ]);
      })
  );

  it.effect("treats an account named as a tenant actor as a defect", () =>
    Effect.gen(function* () {
      const fixture = yield* tenancyFixture;
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer.table(journalEntriesTable).insert({
            actor: { id: fixture.users.owner.userId, kind: "user" },
            change: { contract, type: "tenant.provisioned" },
            owner: { kind: "tenant", tenantId: fixture.tenants.nf },
            subject: { id: fixture.tenants.nf, kind: "tenant" },
          })
        )
      );
      const exit = yield* fixture
        .as("owner")
        .query(audit, page(10))
        .pipe(Effect.exit);
      expect(Exit.hasDies(exit)).toBe(true);
    })
  );

  it("decodes a change type or kind the client does not know as unknown", () => {
    expect(
      Schema.decodeUnknownSync(ChangeView)({ seat: 3, type: "seat.added" })
    ).toEqual({ type: "unknown" });
    expect(
      Schema.decodeUnknownSync(SubjectView)({ id: "id", kind: "invoice" })
    ).toEqual({ kind: "unknown" });
  });
});

describe("journal/audit actors", () => {
  it.effect(
    "lists a removed member as an actor, so the filter still selects their entries",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer
              .table(tenantPeopleTable)
              .patch(fixture.people.teacher.personId, { status: "removed" })
          )
        );
        const listed = yield* fixture.as("admin").query(actors, { slug: nf });
        expect(listed).toEqual(
          expect.arrayContaining([
            { id: fixture.people.teacher.personId, name: expect.any(String) },
          ])
        );
      })
  );

  it.effect(
    "lists every active member of the school as an actor, whether or not a page of the journal shows them",
    () =>
      Effect.gen(function* () {
        const fixture = yield* tenancyFixture;
        const listed = yield* fixture.as("admin").query(actors, { slug: nf });
        expect(listed).toEqual(
          expect.arrayContaining([
            { id: fixture.people.owner.personId, name: expect.any(String) },
            { id: fixture.people.teacher.personId, name: expect.any(String) },
          ])
        );
      })
  );
});
