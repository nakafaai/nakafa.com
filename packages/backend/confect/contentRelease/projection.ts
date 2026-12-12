import type { ContentProjection } from "@nakafa/aksara-contracts/projection/spec";
import {
  familyForProjection,
  projectionArtifactLocale,
} from "@nakafa/aksara-contracts/projection/spec";
import { StageProjectionBatchInputSchema } from "@nakafa/aksara-contracts/transport/batch";
import {
  MAX_PROJECTION_BATCH_BYTES,
  MAX_PROJECTION_BATCH_COUNT,
} from "@nakafa/aksara-contracts/transport/limits";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import contentItemsTable from "@repo/backend/confect/_generated/tables/contentItems";
import contentReleasesTable from "@repo/backend/confect/_generated/tables/contentReleases";
import {
  hashBatch,
  validateStoredBatch,
} from "@repo/backend/confect/contentRelease/batch";
import { ensureDocumentSize } from "@repo/backend/confect/contentRelease/document";
import {
  ReleaseError,
  releaseFail,
} from "@repo/backend/confect/contentRelease/error";
import {
  loadIdentityItem,
  loadStaged,
} from "@repo/backend/confect/contentRelease/model";
import {
  decodeItemJson,
  decodeProjectionJson,
  decodeReleaseJson,
} from "@repo/backend/confect/contentRelease/parse";
import { encodeProjectionJson } from "@repo/backend/confect/contentRelease/wire";
import { getConvexSize } from "convex/values";
import { Array as Arr, Clock, Effect, Schema, Struct } from "effect";

/** Decodes one bounded projection batch through the shared wire contract. */
const decodeBatch = Effect.fn("contentRelease.decodeProjectionBatch")(
  function* (
    releaseId: string,
    batchIndex: number,
    projectionJson: readonly string[]
  ) {
    if (
      projectionJson.length === 0 ||
      projectionJson.length > MAX_PROJECTION_BATCH_COUNT ||
      getConvexSize({
        batchIndex,
        projectionJson: [...projectionJson],
        releaseId,
      }) > MAX_PROJECTION_BATCH_BYTES
    ) {
      return yield* releaseFail(
        "CONTENT_RELEASE_LIMIT",
        `Projection batch ${batchIndex} exceeds its bounded transport contract.`
      );
    }
    const projections = yield* Effect.forEach(
      projectionJson,
      decodeProjectionJson
    );
    return yield* Schema.decodeUnknownEffect(StageProjectionBatchInputSchema)({
      batchIndex,
      projections,
      releaseId,
    }).pipe(
      Effect.mapError(
        () =>
          new ReleaseError({
            code: "CONTENT_RELEASE_INTEGRITY",
            message: `Projection batch ${batchIndex} violates its exact contract.`,
          })
      )
    );
  }
);
/** Confirms one projection belongs to its exact staged upsert. */
const stageProjection = Effect.fn("contentRelease.stageProjection")(function* (
  releaseId: string,
  batchIndex: number,
  batchHash: string,
  projection: ContentProjection,
  projectionJson: string
) {
  const writer = yield* DatabaseWriter;
  const item = yield* loadIdentityItem(
    releaseId,
    projection.contentKey,
    projectionArtifactLocale(projection)
  );
  const artifactLocale = projectionArtifactLocale(projection);
  if (!item) {
    return yield* releaseFail(
      "CONTENT_RELEASE_MISSING",
      `Projection ${projection.contentKey}/${artifactLocale} has no staged item.`
    );
  }
  if (item.projectionReady) {
    return yield* releaseFail(
      "CONTENT_RELEASE_CONFLICT",
      `Projection ${projection.contentKey}/${artifactLocale} was already staged in another batch.`
    );
  }
  const decodedItem = yield* decodeItemJson(item.itemJson);
  if (
    decodedItem.change.operation !== "upsert" ||
    decodedItem.change.family !== familyForProjection(projection)
  ) {
    return yield* releaseFail(
      "CONTENT_RELEASE_INTEGRITY",
      `Projection ${projection.contentKey}/${artifactLocale} does not match its staged upsert.`
    );
  }
  const projected = {
    ...item,
    projectionBatchHash: batchHash,
    projectionBatchIndex: batchIndex,
    projectionJson,
    projectionReady: true,
  };
  yield* ensureDocumentSize(`Projected release item ${item.index}`, projected);
  // Confect patch re-reads the whole row before replacing it, so replace the
  // row loaded above instead of reading it again per staged projection.
  yield* writer
    .table(contentItemsTable)
    .replace(item._id, Struct.omit(projected, ["_id", "_creationTime"]))
    .pipe(Effect.orDie);
});
/** Stages one content projection batch with exact retry identity. */
export const stageProjectionProgram = Effect.fn(
  "contentRelease.stageProjectionBatch"
)(function* (
  releaseId: string,
  batchIndex: number,
  sources: readonly string[]
) {
  const database = yield* DatabaseReader;
  const writer = yield* DatabaseWriter;
  const { release } = yield* loadStaged(releaseId);
  const signed = yield* decodeReleaseJson(release.releaseJson);
  if (release.status !== "staging" || release.abortingAt !== undefined) {
    return yield* releaseFail(
      "CONTENT_RELEASE_STATE",
      `Content release ${releaseId} does not accept ${release.role} projection batches.`
    );
  }
  const batch = yield* decodeBatch(releaseId, batchIndex, sources);
  const projections: readonly ContentProjection[] = batch.projections;
  const entries = Arr.map(projections, (projection) => ({
    projection,
    projectionJson: encodeProjectionJson(projection),
  }));
  const values = Arr.map(entries, ({ projectionJson }) => projectionJson);
  const identities = Arr.map(
    projections,
    (projection) =>
      `${projection.contentKey}\0${projectionArtifactLocale(projection)}`
  );
  if (Arr.dedupe(identities).length !== projections.length) {
    return yield* releaseFail(
      "CONTENT_RELEASE_CONFLICT",
      `Projection batch ${batchIndex} repeats one content head.`
    );
  }
  const batchHash = yield* hashBatch(
    "projection",
    releaseId,
    batchIndex,
    values
  );
  const existing = yield* database
    .table(contentItemsTable)
    .index("by_releaseId_and_projectionBatchIndex", (query) =>
      query.eq("releaseId", releaseId).eq("projectionBatchIndex", batchIndex)
    )
    .take(MAX_PROJECTION_BATCH_COUNT + 1)
    .pipe(Effect.orDie);
  if (existing.length > 0) {
    yield* validateStoredBatch(
      existing.length,
      values.length,
      Arr.map(existing, ({ projectionBatchHash }) => projectionBatchHash),
      batchHash,
      releaseId,
      batchIndex
    );
    return {
      batchIndex,
      created: 0,
      releaseId,
      unchanged: values.length,
    };
  }
  if (
    release.stagedProjections + values.length >
    signed.manifest.projectionCount
  ) {
    return yield* releaseFail(
      "CONTENT_RELEASE_INTEGRITY",
      `Projection batch ${batchIndex} exceeds the signed projection count.`
    );
  }
  for (const { projection, projectionJson } of entries) {
    yield* stageProjection(
      releaseId,
      batchIndex,
      batchHash,
      projection,
      projectionJson
    );
  }
  yield* writer
    .table(contentReleasesTable)
    .patch(release._id, {
      stagedProjections: release.stagedProjections + values.length,
      updatedAt: yield* Clock.currentTimeMillis,
    })
    .pipe(Effect.orDie);
  return {
    batchIndex,
    created: values.length,
    releaseId,
    unchanged: 0,
  };
});
