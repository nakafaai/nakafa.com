import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { lookupProgram } from "@repo/backend/confect/contentRelease/recovery";
import spec from "@repo/backend/confect/contentRelease/recovery.spec";
import { Effect, Layer } from "effect";

/** Exact stored recovery result returned to the authenticated Node verifier. */
const lookup = FunctionImpl.make(
  spec,
  "lookup",
  Effect.fn("contentRelease.recovery.lookup")(function* (args) {
    return yield* lookupProgram(args.releaseId, args.recoveryId);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(lookup),
  GroupImpl.finalize
);
