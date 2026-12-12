import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import contentSectionSourcesTable from "@repo/backend/confect/_generated/tables/contentSectionSources";
import type { Source } from "@repo/backend/confect/contents/sections/schema";
import { Effect } from "effect";

/** Finds the record of the version that a document's sections were made from. */
export const findSource = Effect.fn("contents.sections.findSource")(function* (
  key: Pick<Source, "appLocale" | "contentKey">
) {
  return yield* (yield* DatabaseReader)
    .table(contentSectionSourcesTable)
    .get("by_appLocale_and_contentKey", key.appLocale, key.contentKey)
    .pipe(
      Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
      Effect.orDie
    );
});

/**
 * Whether the index holds the sections of a document, made from exactly
 * `version` with none of them left out. A record with a count is read again, so
 * that the build embeds the sections it still lacks.
 */
export const holdsVersion = Effect.fn("contents.sections.holdsVersion")(
  function* (key: Pick<Source, "appLocale" | "contentKey">, version: string) {
    const record = yield* findSource(key);
    return record?.version === version && record.missing === undefined;
  }
);
