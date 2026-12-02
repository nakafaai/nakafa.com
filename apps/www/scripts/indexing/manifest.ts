import { Array as Arr, Effect, MutableList, Schema } from "effect";
import { readSitemapPageDescriptors } from "@/lib/sitemap/catalog";
import { getSitemapEntries } from "@/lib/sitemap/entries";
import { isUnlistedPath } from "@/lib/static/pages";

const DEFAULT_SITE_INDEX_BATCH_SIZE = 500;

const SiteIndexManifestSummarySchema = Schema.Struct({
  batchCount: Schema.Finite,
  canonicalUrlCount: Schema.Finite,
});

/** Summary returned after processing canonical sitemap URLs in bounded batches. */
export type SiteIndexManifestSummary =
  typeof SiteIndexManifestSummarySchema.Type;

const SiteIndexUrlBatchSchema = Schema.Struct({
  batchIndex: Schema.Finite,
  urls: Schema.Array(Schema.String),
});

/** One bounded set of canonical sitemap URLs for indexing adapters. */
export type SiteIndexUrlBatch = typeof SiteIndexUrlBatchSchema.Type;

/**
 * Processes canonical sitemap URLs from sitemap pages without exposing one list.
 *
 * Adapters receive bounded URL batches, while the manifest retains counters
 * only and never materializes every Nakafa public URL in memory. A processor
 * that answers true ends the pass after its batch, and the summary then counts
 * the batches and URLs read so far.
 */
export function forEachSiteIndexUrlBatch<Failure, Requirements>(
  process: (
    batch: SiteIndexUrlBatch
  ) => Effect.Effect<boolean, Failure, Requirements>,
  options: { batchSize?: number } = {}
) {
  return Effect.gen(function* () {
    const batchSize = options.batchSize ?? DEFAULT_SITE_INDEX_BATCH_SIZE;
    const descriptors = yield* readSitemapPageDescriptors();
    let batchIndex = 0;
    let canonicalUrlCount = 0;
    let currentBatch = MutableList.make<string>();

    for (const descriptor of descriptors) {
      const entries = Arr.filter(
        yield* getSitemapEntries({ pageId: descriptor.id }),
        ({ url }) => !isUnlistedPath(new URL(url).pathname)
      );

      for (const entry of entries) {
        canonicalUrlCount += 1;
        MutableList.append(currentBatch, entry.url);

        if (currentBatch.length >= batchSize) {
          batchIndex += 1;
          const stop = yield* process({
            batchIndex,
            urls: MutableList.toArray(currentBatch),
          });
          if (stop) {
            return { batchCount: batchIndex, canonicalUrlCount };
          }
          currentBatch = MutableList.make<string>();
        }
      }
    }

    // The last batch ends the pass, so its answer does not change what follows.
    if (currentBatch.length > 0) {
      batchIndex += 1;
      yield* process({ batchIndex, urls: MutableList.toArray(currentBatch) });
    }

    return {
      batchCount: batchIndex,
      canonicalUrlCount,
    };
  });
}
