import { FunctionSpec, GroupSpec } from "@confect/core";
import { ReleaseError } from "@repo/backend/confect/contentRelease/error";
import { stageReceiptValidator } from "@repo/backend/confect/contentRelease/spec";
import { Schema } from "effect";

/** Stages one bounded artifact batch from the header of each authenticated artifact. */
export default GroupSpec.make().addFunction(
  FunctionSpec.internalMutation({
    name: "stageArtifactBatch",
    args: () => ({
      artifactJson: Schema.String.pipe(Schema.Array, Schema.mutable),
      batchIndex: Schema.Finite,
      releaseId: Schema.String,
    }),
    returns: () => stageReceiptValidator,
    error: () => ReleaseError,
  })
);
