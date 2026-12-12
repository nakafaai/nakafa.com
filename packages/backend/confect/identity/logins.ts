import type { TenantPeopleDoc } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import schoolLoginsTable from "@repo/backend/confect/_generated/tables/schoolLogins";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import type { LoginNameRefusal } from "@repo/backend/confect/identity/errors";
import {
  LoginExists,
  LoginMissing,
  LoginNameTaken,
} from "@repo/backend/confect/identity/errors";
import {
  LOGIN_NAME_MAX_LENGTH,
  LOGIN_NAME_MIN_LENGTH,
  LOGIN_NAME_PATTERN,
} from "@repo/backend/confect/identity/schema";
import type { TenantSlug } from "@repo/backend/confect/tenancy/slug";
import { isMisleadingName } from "@repo/backend/confect/users/reserved";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Effect, Option, pipe, Result, String as Str, Struct } from "effect";

/**
 * Reads a login name as a person typed it: spaces around it drop and capitals
 * are lowercased. The reasons come in the order a person fixes them: the
 * length, then a character, then a name that could pass for Nakafa, which the
 * one list of `users/reserved` owns.
 */
export function readLoginName(
  input: string
): Result.Result<string, typeof LoginNameRefusal.Type> {
  const name = pipe(input, Str.trim, Str.toLowerCase);
  if (
    name.length < LOGIN_NAME_MIN_LENGTH ||
    name.length > LOGIN_NAME_MAX_LENGTH
  ) {
    return Result.fail("length");
  }
  if (!LOGIN_NAME_PATTERN.test(name)) {
    return Result.fail("characters");
  }
  if (isMisleadingName(name)) {
    return Result.fail("reserved");
  }
  return Result.succeed(name);
}

/** The school login of one Person, if it has one: one indexed read. */
export const loginOf = Effect.fn("identity.logins.of")(function* (
  personId: TenantPeopleDoc["_id"]
) {
  return yield* (yield* DatabaseReader)
    .table(schoolLoginsTable)
    .get("by_personId", personId)
    .pipe(
      Effect.asSome,
      Effect.catchTag("GetByIndexFailure", () => Effect.succeedNone),
      Effect.orDie
    );
});

/**
 * The account that one school login signs in to on its school's host (ADR 0009),
 * or none. A name the school cannot hold, an unknown school or name, a Person
 * who is not active, and an account that a card did not make all read as none,
 * so the answer never tells a visitor which of them held: only a card sets a
 * password, so only a card account has one to check. Every read is indexed.
 */
export const loginAccountOf = Effect.fn("identity.logins.account")(function* (
  slug: TenantSlug,
  loginName: string
) {
  const name = readLoginName(loginName);
  if (Result.isFailure(name)) {
    return Option.none<Id<"users">>();
  }
  const reader = yield* DatabaseReader;
  const tenant = yield* reader
    .table(tenantsTable)
    .index("by_slug", (query) => query.eq("slug", slug))
    .first()
    .pipe(Effect.orDie);
  if (Option.isNone(tenant)) {
    return Option.none<Id<"users">>();
  }
  const login = yield* reader
    .table(schoolLoginsTable)
    .index("by_tenantId_and_name", (query) =>
      query.eq("tenantId", tenant.value._id).eq("name", name.success)
    )
    .first()
    .pipe(Effect.orDie);
  if (Option.isNone(login)) {
    return Option.none<Id<"users">>();
  }
  const person = yield* reader
    .table(tenantPeopleTable)
    .get(login.value.personId)
    .pipe(Effect.orDie);
  return person.status === "active" &&
    person.account.state === "claimed" &&
    person.account.method === "card"
    ? Option.some(person.account.userId)
    : Option.none<Id<"users">>();
});

/** Whether a Person of the school already holds the login name: one indexed read. */
const isLoginNameTaken = Effect.fn("identity.logins.taken")(function* (
  person: TenantPeopleDoc,
  name: string
) {
  const holder = yield* (yield* DatabaseReader)
    .table(schoolLoginsTable)
    .index("by_tenantId_and_name", (query) =>
      query.eq("tenantId", person.tenantId).eq("name", name)
    )
    .first()
    .pipe(Effect.orDie);
  return Option.isSome(holder);
});

/**
 * Gives one Person the school's login name, once. A name belongs to one Person
 * of its school, and a Person holds one name, so the two checks are the only
 * refusals. The caller's transaction writes the row, so two requests for one
 * name cannot both win.
 */
export const claimLoginName = Effect.fn("identity.logins.claim")(function* (
  person: TenantPeopleDoc,
  name: string
) {
  if (Option.isSome(yield* loginOf(person._id))) {
    return yield* new LoginExists();
  }
  if (yield* isLoginNameTaken(person, name)) {
    return yield* new LoginNameTaken();
  }
  yield* (yield* DatabaseWriter)
    .table(schoolLoginsTable)
    .insert({ name, personId: person._id, tenantId: person.tenantId })
    .pipe(Effect.orDie);
});

/**
 * Gives the school login of one Person a new name, which no other Person of its school holds. A Person without a
 * login has none to rename. The row keeps its ID and its creation time, so the list keeps its issue time, and the
 * account and its password stay as they are. Answers whether the name changed: a name the login already holds
 * writes nothing.
 */
export const renameLoginName = Effect.fn("identity.logins.rename")(function* (
  person: TenantPeopleDoc,
  name: string
) {
  const login = yield* loginOf(person._id);
  if (Option.isNone(login)) {
    return yield* new LoginMissing();
  }
  if (login.value.name === name) {
    return false;
  }
  if (yield* isLoginNameTaken(person, name)) {
    return yield* new LoginNameTaken();
  }
  yield* (yield* DatabaseWriter)
    .table(schoolLoginsTable)
    .replace(
      login.value._id,
      Struct.assign(Struct.omit(login.value, ["_creationTime", "_id"]), {
        name,
      })
    )
    .pipe(Effect.orDie);
  return true;
});
