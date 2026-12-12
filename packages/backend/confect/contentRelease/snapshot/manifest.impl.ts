import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { stageManifest } from "@repo/backend/confect/contentRelease/snapshot/manifest";
import spec from "@repo/backend/confect/contentRelease/snapshot/manifest.spec";
import { Effect, Layer } from "effect";

const stageSnapshot = FunctionImpl.make(
  spec,
  "stageSnapshot",
  Effect.fn("contentRelease.snapshot.manifest.stageSnapshot")(function* (args) {
    return yield* stageManifest(args.releaseId, args.snapshotJson);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(stageSnapshot),
  GroupImpl.finalize
);
