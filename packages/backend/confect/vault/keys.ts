import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import connectorKeysTable from "@repo/backend/confect/_generated/tables/connectorKeys";
import tenantKeysTable from "@repo/backend/confect/_generated/tables/tenantKeys";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import vaultKeysTable from "@repo/backend/confect/_generated/tables/vaultKeys";
import { deriveKeys, open, seal } from "@repo/backend/confect/vault/cipher";
import { readRing } from "@repo/backend/confect/vault/ring";
import { VaultError } from "@repo/backend/confect/vault/schema";
import { encodeJsonText } from "@repo/utilities/json";
import { Clock, Effect, HashMap, Option } from "effect";
import { SecureRandom } from "effect/crypto";

/** Bytes in every key that a root key wraps: a learner's key and a school's key. */
const KEY_BYTES = 32;
/** The generation of the first key that a school gets. */
const FIRST_GENERATION = 1;

type UserId = Docs["users"]["_id"];
type TenantId = Docs["tenants"]["_id"];
type Ring = Effect.Success<ReturnType<typeof readRing>>;

/** What a wrapped learner key is bound to: it unwraps only for that learner. */
export function wrapBinding(userId: UserId) {
  return encodeJsonText(["nakafa/vault/key/v1", userId]);
}

/**
 * What a wrapped school key is bound to: one school and one generation. Its
 * label differs from a learner's, so a key of either kind never unwraps as the
 * other.
 */
export function tenantWrapBinding(tenantId: TenantId, generation: number) {
  return encodeJsonText(["nakafa/vault/school-key/v1", tenantId, generation]);
}

/**
 * Unwraps a stored key with the root key that its row names, for the binding it
 * was wrapped under. A root key that the ring does not hold is reason
 * `configuration`: the environment lacks a key that stored data names. A stored key
 * that does not open under its root key is reason `key`.
 */
export const unwrap = Effect.fn("vault.keys.unwrap")(function* (
  ring: Ring,
  root: string,
  wrapped: ArrayBuffer,
  binding: string
) {
  const rootKey = yield* ring.keys.pipe(
    HashMap.get(root),
    Effect.fromOption,
    Effect.mapError(() => new VaultError({ reason: "configuration" }))
  );
  return yield* open(rootKey, binding, wrapped).pipe(
    Effect.mapError(() => new VaultError({ reason: "key" }))
  );
});

/** Finds the stored key row of one learner. */
const findKey = Effect.fn("vault.keys.find")(function* (userId: UserId) {
  return yield* (yield* DatabaseReader)
    .table(vaultKeysTable)
    .get("by_userId", userId)
    .pipe(
      Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
});

/** Finds the newest key row of one school, the generation that seals its text. */
const findTenantKey = Effect.fn("vault.keys.findTenant")(function* (
  tenantId: TenantId
) {
  return yield* (yield* DatabaseReader)
    .table(tenantKeysTable)
    .index(
      "by_tenantId_and_generation",
      (query) => query.eq("tenantId", tenantId),
      "desc"
    )
    .first()
    .pipe(Effect.orDie);
});

/**
 * Reads a learner's keys to open sealed values. It fails with reason `key` when
 * the learner has no key: nothing was sealed yet, or the key was shredded.
 */
export const readLearnerKeys = Effect.fn("vault.keys.read")(function* (
  userId: UserId
) {
  const row = yield* findKey(userId);
  if (!row) {
    return yield* new VaultError({ reason: "key" });
  }
  const key = yield* unwrap(
    yield* readRing(),
    row.root,
    row.wrapped,
    wrapBinding(userId)
  );
  return { ...(yield* deriveKeys(key)), userId };
});

/** The keys of one learner, as `readLearnerKeys` and `ensureLearnerKeys` return them. */
export type LearnerKeys = Effect.Success<ReturnType<typeof readLearnerKeys>>;

/**
 * Reads a school's keys to open and seal its text, from its newest generation.
 * It fails with reason `key` when the school has no key. Provisioning writes the
 * first key together with the school, so a school without one is a defect in
 * its data (ADR 0030).
 */
export const readTenantKeys = Effect.fn("vault.keys.readTenant")(function* (
  tenantId: TenantId
) {
  const row = yield* findTenantKey(tenantId);
  if (Option.isNone(row)) {
    return yield* new VaultError({ reason: "key" });
  }
  const { generation, root, wrapped } = row.value;
  const key = yield* unwrap(
    yield* readRing(),
    root,
    wrapped,
    tenantWrapBinding(tenantId, generation)
  );
  return { ...(yield* deriveKeys(key)), generation, tenantId };
});

/** The keys of one school, as `readTenantKeys` returns them. */
export type TenantKeys = Effect.Success<ReturnType<typeof readTenantKeys>>;

/**
 * Reads a learner's keys to seal values, and creates the key on first use: 32
 * random bytes, stored only wrapped by the current root key. A deleted account
 * gets no key.
 */
export const ensureLearnerKeys = Effect.fn("vault.keys.ensure")(function* (
  userId: UserId
) {
  const ring = yield* readRing();
  const row = yield* findKey(userId);
  if (row) {
    const key = yield* unwrap(ring, row.root, row.wrapped, wrapBinding(userId));
    return { ...(yield* deriveKeys(key)), userId };
  }
  // A write that outlives its account must not give a deleted learner a new
  // key: nothing would ever shred it again.
  const user = yield* (yield* DatabaseReader)
    .table(usersTable)
    .get(userId)
    .pipe(
      Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
  if (!user || user.deletedAt !== undefined) {
    return yield* new VaultError({ reason: "key" });
  }
  const key = yield* (yield* SecureRandom.SecureRandom).randomBytes(KEY_BYTES);
  yield* (yield* DatabaseWriter)
    .table(vaultKeysTable)
    .insert({
      createdAt: yield* Clock.currentTimeMillis,
      root: ring.current.id,
      userId,
      wrapped: yield* seal(ring.current.keys, wrapBinding(userId), key),
    })
    .pipe(Effect.orDie);
  return { ...(yield* deriveKeys(key)), userId };
}, Effect.provide(SecureRandom.layerWebCrypto));

/**
 * Creates generation 1 of a school's key: 32 random bytes, stored only wrapped
 * by the current root key. Provisioning calls it in the transaction that inserts
 * the school, so no school exists without a key.
 */
export const createTenantKey = Effect.fn("vault.keys.createTenant")(function* (
  tenantId: TenantId
) {
  const ring = yield* readRing();
  const key = yield* (yield* SecureRandom.SecureRandom).randomBytes(KEY_BYTES);
  yield* (yield* DatabaseWriter)
    .table(tenantKeysTable)
    .insert({
      createdAt: yield* Clock.currentTimeMillis,
      generation: FIRST_GENERATION,
      root: ring.current.id,
      tenantId,
      wrapped: yield* seal(
        ring.current.keys,
        tenantWrapBinding(tenantId, FIRST_GENERATION),
        key
      ),
    })
    .pipe(Effect.orDie);
}, Effect.provide(SecureRandom.layerWebCrypto));

/** Finds the one row of the connector key, or null while no Google account has been blinded. */
const findConnectorKey = Effect.fn("vault.keys.findConnector")(function* () {
  return yield* (yield* DatabaseReader)
    .table(connectorKeysTable)
    .get("by_key", "primary")
    .pipe(
      Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
});

/** What the connector key's wrap is bound to: the platform's own key, with no owner. */
export function connectorWrapBinding() {
  return encodeJsonText(["nakafa/vault/connector-key/v1"]);
}

/**
 * Derives the connector key's keys, and creates the key on first use: 32 random
 * bytes, stored only wrapped by the current root key. Every connection blinds a
 * Google account with these keys, so one account gets one blind under every owner
 * (ADR 0015). The key is never shredded.
 */
export const ensureConnectorKeys = Effect.fn("vault.keys.ensureConnector")(
  function* () {
    const ring = yield* readRing();
    const row = yield* findConnectorKey();
    if (row) {
      const key = yield* unwrap(
        ring,
        row.root,
        row.wrapped,
        connectorWrapBinding()
      );
      return yield* deriveKeys(key);
    }
    const key = yield* (yield* SecureRandom.SecureRandom).randomBytes(
      KEY_BYTES
    );
    yield* (yield* DatabaseWriter)
      .table(connectorKeysTable)
      .insert({
        createdAt: yield* Clock.currentTimeMillis,
        key: "primary",
        root: ring.current.id,
        wrapped: yield* seal(ring.current.keys, connectorWrapBinding(), key),
      })
      .pipe(Effect.orDie);
    return yield* deriveKeys(key);
  },
  Effect.provide(SecureRandom.layerWebCrypto)
);

/**
 * Deletes a learner's key. Everything sealed for the learner stays unreadable,
 * in old backups too once every copy of the root key that wrapped it is
 * destroyed.
 */
export const shredLearnerKeys = Effect.fn("vault.keys.shred")(function* (
  userId: UserId
) {
  const row = yield* findKey(userId);
  if (!row) {
    return false;
  }
  yield* (yield* DatabaseWriter)
    .table(vaultKeysTable)
    .delete(row._id)
    .pipe(Effect.orDie);
  return true;
});
