import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { seedCard } from "@repo/backend/confect/identity/seed/card";
import spec from "@repo/backend/confect/identity/seed.spec";
import { Effect, Layer } from "effect";

const card = FunctionImpl.make(
  spec,
  "card",
  Effect.fn("identity.seed.card.function")(function* (args) {
    return yield* seedCard(args);
  })
);

/** Implements the acceptance seed of `seed.spec.ts`. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(card),
  GroupImpl.finalize
);
