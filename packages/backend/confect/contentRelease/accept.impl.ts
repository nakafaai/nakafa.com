import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { acceptProgram } from "@repo/backend/confect/contentRelease/accept";
import spec from "@repo/backend/confect/contentRelease/accept.spec";
import { Effect, Layer } from "effect";

/** Builds the cumulative terminal receipt retained by an aborted recovery. */
const accept = FunctionImpl.make(
  spec,
  "accept",
  Effect.fn("contentRelease.accept.accept")(function* (args) {
    return yield* acceptProgram(args.releaseId, args.recoveryId);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(accept),
  GroupImpl.finalize
);
