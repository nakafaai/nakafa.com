import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/vault/keys.spec";
import { rewrapKeys } from "@repo/backend/confect/vault/rewrap";
import { Effect, Layer } from "effect";

/** Keys one call moves: far below the transaction write limit. */
const PAGE_SIZE = 200;

const rewrap = FunctionImpl.make(
  spec,
  "rewrap",
  Effect.fn("vault.keys.rewrapPage")(function* () {
    return yield* rewrapKeys(PAGE_SIZE).pipe(Effect.orDie);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(rewrap),
  GroupImpl.finalize
);
