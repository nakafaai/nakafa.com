import { Table } from "@confect/core";
import { contentGenerationValidator } from "@repo/backend/confect/contentRelease/generation";
import { modelSlotValidator } from "@repo/backend/confect/contentRelease/models/slot";
import {
  activeOriginValidator,
  activeSnapshotsValidator,
  appLocaleValidator,
} from "@repo/backend/confect/contentRelease/spec";
import { Schema } from "effect";
export default Table.make(() =>
  Schema.Struct({
    activeAppLocales: Schema.optionalKey(
      appLocaleValidator.pipe(Schema.Array, Schema.mutable)
    ),
    activeContentGeneration: Schema.optionalKey(contentGenerationValidator),
    activeManifestHash: Schema.optionalKey(Schema.String),
    activeOrigin: Schema.optionalKey(activeOriginValidator),
    activeReleaseId: Schema.optionalKey(Schema.String),
    activeSequence: Schema.optionalKey(Schema.Finite),
    activeSnapshots: Schema.optionalKey(activeSnapshotsValidator),
    articleManifestHash: Schema.optionalKey(Schema.String),
    articleReleaseId: Schema.optionalKey(Schema.String),
    articleSequence: Schema.optionalKey(Schema.Finite),
    articleSlot: modelSlotValidator,
    candidateManifestHash: Schema.optionalKey(Schema.String),
    candidateReleaseId: Schema.optionalKey(Schema.String),
    candidateSequence: Schema.optionalKey(Schema.Finite),
    key: Schema.Literal("primary"),
    materialManifestHash: Schema.optionalKey(Schema.String),
    materialReleaseId: Schema.optionalKey(Schema.String),
    materialSequence: Schema.optionalKey(Schema.Finite),
    materialSlot: modelSlotValidator,
    nextSequence: Schema.Finite,
    recoveryManifestHash: Schema.optionalKey(Schema.String),
    recoveryReleaseId: Schema.optionalKey(Schema.String),
    recoverySequence: Schema.optionalKey(Schema.Finite),
    searchManifestHash: Schema.optionalKey(Schema.String),
    searchReleaseId: Schema.optionalKey(Schema.String),
    searchSequence: Schema.optionalKey(Schema.Finite),
    searchSlot: modelSlotValidator,
    updatedAt: Schema.Finite,
  })
).index("by_key", ["key"]);
