import { ContentVerificationKeyResolver } from "@nakafa/aksara-contracts/signature/spec";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  recomputeProgram,
  verifyArtifactBatchProgram,
  verifySnapshotFamilyProgram,
} from "@repo/backend/confect/contentRelease/proof/verify";
import spec from "@repo/backend/confect/contentRelease/proof/verify.spec";
import { contentKeyResolver } from "@repo/backend/content/trust";
import { Effect, Layer } from "effect";

const verifyArtifacts = FunctionImpl.make(
  spec,
  "verifyArtifacts",
  Effect.fn("contentRelease.proof.verify.verifyArtifacts")(function* (args) {
    return yield* verifyArtifactBatchProgram(
      args.manifestHash,
      args.releaseId,
      args.batchIndex
    ).pipe(
      Effect.provideService(ContentVerificationKeyResolver, contentKeyResolver)
    );
  })
);
const verifySnapshots = FunctionImpl.make(
  spec,
  "verifySnapshots",
  Effect.fn("contentRelease.proof.verify.verifySnapshots")(function* (args) {
    return yield* verifySnapshotFamilyProgram(
      args.manifestHash,
      args.releaseId,
      args.family
    ).pipe(
      Effect.provideService(ContentVerificationKeyResolver, contentKeyResolver)
    );
  })
);
const verifyRelease = FunctionImpl.make(
  spec,
  "verifyRelease",
  Effect.fn("contentRelease.proof.verify.verifyRelease")(function* (args) {
    return yield* recomputeProgram(
      args.manifestHash,
      args.releaseId,
      args.verifiedArtifacts,
      args.snapshotProofs
    ).pipe(
      Effect.provideService(ContentVerificationKeyResolver, contentKeyResolver),
      Effect.as(null)
    );
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(verifyArtifacts),
  Layer.provide(verifySnapshots),
  Layer.provide(verifyRelease),
  GroupImpl.finalize
);
