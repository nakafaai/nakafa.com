import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { commitProgram } from "@repo/backend/confect/contentRelease/proof/commit";
import spec from "@repo/backend/confect/contentRelease/proof/commit.spec";
import { Effect, Layer } from "effect";

const commitProof = FunctionImpl.make(
  spec,
  "commitProof",
  Effect.fn("contentRelease.proof.commit.commitProof")(function* (args) {
    return yield* commitProgram(args.proofJson);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(commitProof),
  GroupImpl.finalize
);
