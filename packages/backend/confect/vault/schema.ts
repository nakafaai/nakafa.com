import { Id } from "@repo/backend/confect/_generated/id";
import { Schema } from "effect";

/** The name of one root key in `VAULT_ROOT_KEYS`. */
export const RootKeyId = Schema.String.check(
  Schema.isPattern(/^[a-z0-9]{1,16}$/u)
);

/** A sealed value as stored: format, nonce, ciphertext and tag in one value. */
export const Sealed = Schema.instanceOf(ArrayBuffer);

/**
 * One learner's key, wrapped by the root key that `root` names. Once this row
 * is deleted and every copy of that root key is destroyed, nothing sealed for
 * the learner can be read, old backups included.
 */
export const VaultKey = Schema.Struct({
  createdAt: Schema.Finite,
  root: RootKeyId,
  userId: Id("users"),
  wrapped: Sealed,
});

/**
 * One key of a school, wrapped by the root key that `root` names. A school has
 * one row for each generation, counted from 1. The newest generation seals new
 * text (ADR 0030).
 */
export const TenantKey = Schema.Struct({
  createdAt: Schema.Finite,
  generation: Schema.Int.check(Schema.isGreaterThan(0)),
  root: RootKeyId,
  tenantId: Id("tenants"),
  wrapped: Sealed,
});

/**
 * The connectors' one key, wrapped by the root key that `root` names. It blinds a
 * Google account to the same value under every owner, so the connections of one
 * account can be counted across schools and learners (ADR 0015). No owner derives
 * it, and it is never shredded, because a shredded key would strand every blind it
 * made.
 */
export const ConnectorKey = Schema.Struct({
  createdAt: Schema.Finite,
  key: Schema.Literal("primary"),
  root: RootKeyId,
  wrapped: Sealed,
});

/**
 * The stored field a sealed value belongs to. A value opens only for the owner
 * and the field it was sealed for. When the field belongs to one row, `row` holds
 * the values that name that row, in a fixed order (ADR 0024), so a value copied
 * to another row never opens.
 */
export const VaultField = Schema.Struct({
  field: Schema.String,
  row: Schema.Union([Schema.String, Schema.Finite]).pipe(
    Schema.Array,
    Schema.optionalKey
  ),
  table: Schema.String,
});

/**
 * Why the vault could not seal or open. `configuration`: `VAULT_ROOT_KEYS` is
 * missing or malformed, the platform cannot derive one of its root keys, or a
 * stored key names a root key that the environment does not hold. `key`: the
 * learner or the school has no key, the account is deleted, or a stored key does
 * not open under the root key it names. `cipher`: the value does not open for this
 * owner, table, field and row, or it was changed. It also covers sealed content
 * that authenticates but does not decode as the value its module expects.
 * `runtime`: the platform could not derive or seal a learner's or a school's key,
 * which says nothing about stored data. No reason carries key material or text.
 */
export class VaultError extends Schema.TaggedError<
  VaultError,
  { readonly brand: unique symbol }
>()("VaultError", {
  reason: Schema.Literals(["configuration", "key", "cipher", "runtime"]),
}) {}
