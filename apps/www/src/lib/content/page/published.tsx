import "@tanstack/react-start/server-only";

import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { PublicPageProjectionSchema } from "@nakafa/aksara-contracts/projection/page";
import { PublicContentRuntimeFoundSchema } from "@nakafa/aksara-contracts/runtime/spec";
import { Effect, Function as Fn, Option, Schema } from "effect";
import { readRenderedBody } from "@/lib/content/published/body";
import type {
  PublishedContentData,
  PublishedContentRouteInput,
} from "@/lib/content/published/exchange";
import { readCurrentPublishedContent } from "@/lib/content/published/exchange";
import { decodePublishedPage } from "@/lib/content/published/projection";
import { marketingRenderers } from "@/lib/content/renderer/registry/marketing";

/** Current public Page identity resolved from signed runtime state. */
type CurrentPublishedPageInput = PublishedContentRouteInput;

const PublishedPageDataSchema = Schema.Struct({
  activeReleaseId: PublicContentRuntimeFoundSchema.fields.activeReleaseId,
  artifact: PublicContentRuntimeFoundSchema.fields.artifact,
  projection: PublicPageProjectionSchema,
  rendererManifest: PublicContentRuntimeFoundSchema.fields.rendererManifest,
  sourcePath: PublicContentRuntimeFoundSchema.fields.sourcePath,
  sourceRevision: Schema.NullOr(GitCommitShaSchema),
});

/** Narrows one authenticated runtime exchange to a signed Page. */
const decodePageData = Effect.fn("NakafaContent.decodePageData")(function* (
  data: PublishedContentData,
  input: CurrentPublishedPageInput
) {
  const projection = yield* decodePublishedPage(data.projection, input);
  return {
    activeReleaseId: data.activeReleaseId,
    artifact: data.artifact,
    projection,
    rendererManifest: data.rendererManifest,
    sourcePath: data.sourcePath,
    sourceRevision: data.sourceRevision,
  } satisfies PublishedPageData;
});

/** Verified signed runtime data narrowed to the Page projection contract. */
type PublishedPageData = typeof PublishedPageDataSchema.Type;

/** Reads a Page directly from the signed current runtime. */
const readCurrentPublishedPage = Effect.fn(
  "NakafaContent.readCurrentPublishedPage"
)(function* (input: CurrentPublishedPageInput) {
  const data = yield* readCurrentPublishedContent(input);
  return yield* decodePageData(data, input);
});

/** Evaluates one Page artifact already authenticated by its runtime exchange. */
const renderPageArtifact = Effect.fn("NakafaContent.renderPageArtifact")(
  function* (data: PublishedPageData) {
    const body = yield* readRenderedBody(
      data.artifact,
      Fn.identity,
      marketingRenderers
    );
    return {
      artifactHash: data.artifact.artifactHash,
      body,
      projection: data.projection,
      rawMdx: data.artifact.payload.rawMdx,
      sourcePath: data.sourcePath,
      sourceRevision: data.sourceRevision,
    };
  }
);

/** Reads one current Page, or none for a truthful signed absence. */
const readCurrentPublished = Effect.fn("www.pages.current")(function* (
  input: CurrentPublishedPageInput
) {
  return yield* readCurrentPublishedPage(input).pipe(
    Effect.asSome,
    Effect.catchTag("PublishedMissingError", () => Effect.succeedNone)
  );
});

/** Renders the current Page JSX, resolved without a second runtime lookup. */
export const renderCurrentPublishedPage = Effect.fn("www.pages.renderCurrent")(
  function* (input: CurrentPublishedPageInput) {
    const data = yield* readCurrentPublished(input);
    if (Option.isNone(data)) {
      return Option.none();
    }
    return Option.some(yield* renderPageArtifact(data.value));
  }
);
