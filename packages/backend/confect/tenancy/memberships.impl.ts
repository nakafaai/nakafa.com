import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import { requireAuth } from "@repo/backend/confect/auth/session";
import session from "@repo/backend/confect/middleware/session.impl";
import spec from "@repo/backend/confect/tenancy/memberships.spec";
import { tenantProfile } from "@repo/backend/confect/tenancy/profile";
import { Effect, Layer, Struct } from "effect";

/**
 * The caller's active member Persons, newest first, so a school the account just opened or
 * joined leads its list; each tenant is read concurrently, and operator Persons never appear here.
 */
const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("tenancy.memberships.list")(function* ({ paginationOpts }) {
    const { appUser } = yield* requireAuth();
    const reader = yield* DatabaseReader;
    const people = yield* reader
      .table(tenantPeopleTable)
      .index(
        "by_account_userId_and_kind_and_status",
        (query) =>
          query
            .eq("account.userId", appUser._id)
            .eq("kind", "member")
            .eq("status", "active"),
        "desc"
      )
      .paginate(paginationOpts)
      .pipe(Effect.orDie);
    const page = yield* Effect.forEach(
      people.page,
      (person) =>
        reader
          .table(tenantsTable)
          .get(person.tenantId)
          .pipe(
            Effect.orDie,
            Effect.flatMap(tenantProfile),
            Effect.map((profile) => ({
              person: { id: person._id, name: person.name },
              tenant: profile,
            }))
          ),
      { concurrency: "unbounded" }
    );
    return Struct.assign(people, { page });
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(list),
  Layer.provide(session),
  GroupImpl.finalize
);
