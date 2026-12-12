import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  artifactBatchProgram,
  artifactPlanProgram,
  pageProgram,
  routePageProgram,
  stateProgram,
} from "@repo/backend/confect/contentRelease/proof/read";
import spec from "@repo/backend/confect/contentRelease/proof/read.spec";
import { Effect, Layer } from "effect";

const state = FunctionImpl.make(
  spec,
  "state",
  Effect.fn("contentRelease.proof.read.state")(function* (args) {
    return yield* stateProgram(args.manifestHash, args.releaseId);
  })
);
const artifactPlan = FunctionImpl.make(
  spec,
  "artifactPlan",
  Effect.fn("contentRelease.proof.read.artifactPlan")(function* (args) {
    return yield* artifactPlanProgram(args.manifestHash, args.releaseId);
  })
);
const artifactBatch = FunctionImpl.make(
  spec,
  "artifactBatch",
  Effect.fn("contentRelease.proof.read.artifactBatch")(function* (args) {
    return yield* artifactBatchProgram(args.releaseId, args.batchIndex);
  })
);
const page = FunctionImpl.make(
  spec,
  "page",
  Effect.fn("contentRelease.proof.read.page")(function* (args) {
    return yield* pageProgram(args.afterIndex, args.releaseId);
  })
);
const routePage = FunctionImpl.make(
  spec,
  "routePage",
  Effect.fn("contentRelease.proof.read.routePage")(function* (args) {
    return yield* routePageProgram(args.afterIndex, args.releaseId);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(state),
  Layer.provide(artifactPlan),
  Layer.provide(artifactBatch),
  Layer.provide(page),
  Layer.provide(routePage),
  GroupImpl.finalize
);
