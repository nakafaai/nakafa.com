import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import contentArtifactFactsTable from "@repo/backend/confect/_generated/tables/contentArtifactFacts";
import contentHeadsTable from "@repo/backend/confect/_generated/tables/contentHeads";
import contentItemsTable from "@repo/backend/confect/_generated/tables/contentItems";
import { loadArtifactFacts } from "@repo/backend/confect/contentRelease/artifact/facts";
import { ROLLBACK_RETENTION_MS } from "@repo/backend/confect/contentRelease/spec";
import { Array as Arr, Clock, Effect, Option } from "effect";

/** Checks whether any retained immutable version still owns an artifact. */
export const isArtifactReferenced = Effect.fn(
  "contentRelease.isArtifactReferenced"
)(function* (artifactHash: string) {
  const database = yield* DatabaseReader;
  const [head, item] = yield* Effect.all([
    database
      .table(contentHeadsTable)
      .index("by_artifactHash_and_sequence", (query) =>
        query.eq("artifactHash", artifactHash)
      )
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie),
    database
      .table(contentItemsTable)
      .index("by_artifactHash", (query) =>
        query.eq("artifactHash", artifactHash)
      )
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie),
  ]);
  return head !== null || item !== null;
});

/**
 * Starts retention when deleting rows removes an artifact's final reference.
 *
 * Retention lives only in the small artifact facts, never in the body.
 */
export const retainOrphanedArtifacts = Effect.fn(
  "contentRelease.retainOrphanedArtifacts"
)(function* (artifactHashes: Iterable<string>, now?: number) {
  const writer = yield* DatabaseWriter;
  const timestamp = now ?? (yield* Clock.currentTimeMillis);
  const hashes = Arr.dedupe(artifactHashes);
  for (const artifactHash of hashes) {
    if (yield* isArtifactReferenced(artifactHash)) {
      continue;
    }
    const facts = yield* loadArtifactFacts(artifactHash);
    const retainUntil = timestamp + ROLLBACK_RETENTION_MS;
    if (facts && facts.retainUntil < retainUntil) {
      yield* writer
        .table(contentArtifactFactsTable)
        .patch(facts._id, {
          retainUntil,
        })
        .pipe(Effect.orDie);
    }
  }
});
