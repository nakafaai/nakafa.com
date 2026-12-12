import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { abortProgram } from "@repo/backend/confect/contentRelease/abort";
import { stageProgram } from "@repo/backend/confect/contentRelease/manifest";
import spec from "@repo/backend/confect/contentRelease/manifest.spec";
import { Effect, Layer } from "effect";

const stageRelease = FunctionImpl.make(
  spec,
  "stageRelease",
  Effect.fn("contentRelease.manifest.stageRelease")(function* (args) {
    return yield* stageProgram(
      "candidate",
      args.releaseJson,
      args.rendererJson
    );
  })
);
const stageRecovery = FunctionImpl.make(
  spec,
  "stageRecovery",
  Effect.fn("contentRelease.manifest.stageRecovery")(function* (args) {
    return yield* stageProgram("recovery", args.releaseJson, args.rendererJson);
  })
);
const abort = FunctionImpl.make(
  spec,
  "abort",
  Effect.fn("contentRelease.manifest.abort")(function* (args) {
    return yield* abortProgram(args.releaseId);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(stageRelease),
  Layer.provide(stageRecovery),
  Layer.provide(abort),
  GroupImpl.finalize
);
