import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  readModelStatus,
  restartModelBuild,
  resumeModelBuild,
} from "@repo/backend/confect/contentRelease/models";
import spec from "@repo/backend/confect/contentRelease/models.spec";
import { Effect, Layer } from "effect";

const restart = FunctionImpl.make(
  spec,
  "restart",
  Effect.fn("contentRelease.models.restart")(function* (args) {
    return yield* restartModelBuild(args);
  })
);
const status = FunctionImpl.make(
  spec,
  "status",
  Effect.fn("contentRelease.models.status")(function* ({ releaseId }) {
    return yield* readModelStatus(releaseId);
  })
);
const resume = FunctionImpl.make(
  spec,
  "resume",
  Effect.fn("contentRelease.models.resume")(function* ({
    generation,
    releaseId,
  }) {
    return yield* resumeModelBuild(releaseId, generation);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(restart),
  Layer.provide(status),
  Layer.provide(resume),
  GroupImpl.finalize
);
