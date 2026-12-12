import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import quranRowsTable from "@repo/backend/confect/_generated/tables/quranRows";
import quranSearchTable from "@repo/backend/confect/_generated/tables/quranSearch";
import { releaseFail } from "@repo/backend/confect/contentRelease/error";
import type {
  QuranDocumentSchema,
  QuranSearchDocumentSchema,
} from "@repo/backend/confect/contentRelease/snapshot/shape";
import type { WithoutSystemFields } from "convex/server";
import { Effect } from "effect";

/** Validates the complete search companion of an existing immutable Quran row. */
const verifySearchReplay = Effect.fn("contentRelease.verifyQuranSearchReplay")(
  function* (
    snapshotId: string,
    searchStored: WithoutSystemFields<Docs["quranSearch"]> | null,
    searchByIndex: Docs["quranSearch"] | null,
    searchByIdentity: Docs["quranSearch"] | null
  ) {
    if (searchStored === null) {
      if (searchByIndex !== null) {
        return yield* releaseFail(
          "CONTENT_RELEASE_CONFLICT",
          `Quran snapshot ${snapshotId} has an orphaned search row.`
        );
      }
      return;
    }
    if (
      !(searchByIndex && searchByIdentity) ||
      searchByIndex._id !== searchByIdentity._id ||
      searchByIndex.assetId !== searchStored.assetId ||
      searchByIndex.identity !== searchStored.identity ||
      searchByIndex.appLocale !== searchStored.appLocale ||
      searchByIndex.rowHash !== searchStored.rowHash ||
      searchByIndex.surahNumber !== searchStored.surahNumber ||
      searchByIndex.text !== searchStored.text
    ) {
      return yield* releaseFail(
        "CONTENT_RELEASE_CONFLICT",
        `Quran snapshot ${snapshotId} has a search identity collision.`
      );
    }
  }
);

/** Stores one prepared immutable Quran row at its exact signed snapshot index. */
export const stageQuranRow = Effect.fn("contentRelease.stageQuranRow")(
  function* (
    snapshotId: string,
    index: number,
    document: typeof QuranDocumentSchema.Type,
    search: typeof QuranSearchDocumentSchema.Type | undefined
  ) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const stored = { ...document, index, snapshotId };
    const searchStored =
      search === undefined ? null : { ...search, index, snapshotId };
    const [byIndex, byIdentity, searchByIndex, searchByIdentity] =
      yield* Effect.all([
        database
          .table(quranRowsTable)
          .get("by_snapshotId_and_index", snapshotId, index)
          .pipe(
            Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
            Effect.orDie
          ),
        database
          .table(quranRowsTable)
          .get("by_snapshotId_and_identity", snapshotId, document.identity)
          .pipe(
            Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
            Effect.orDie
          ),
        database
          .table(quranSearchTable)
          .get("by_snapshotId_and_index", snapshotId, index)
          .pipe(
            Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
            Effect.orDie
          ),
        searchStored === null
          ? Effect.succeed(null)
          : database
              .table(quranSearchTable)
              .get(
                "by_snapshotId_and_identity",
                snapshotId,
                searchStored.identity
              )
              .pipe(
                Effect.catchTag("GetByIndexFailure", () =>
                  Effect.succeed(null)
                ),
                Effect.orDie
              ),
      ]);
    if (byIndex || byIdentity) {
      if (
        !(byIndex && byIdentity) ||
        byIndex._id !== byIdentity._id ||
        byIndex.firstVerse !== stored.firstVerse ||
        byIndex.identity !== stored.identity ||
        byIndex.kind !== stored.kind ||
        byIndex.appLocale !== stored.appLocale ||
        byIndex.rowJson !== stored.rowJson ||
        byIndex.rowHash !== stored.rowHash ||
        byIndex.surahNumber !== stored.surahNumber
      ) {
        return yield* releaseFail(
          "CONTENT_RELEASE_CONFLICT",
          `Quran snapshot ${snapshotId} has a row identity collision.`
        );
      }
      yield* verifySearchReplay(
        snapshotId,
        searchStored,
        searchByIndex,
        searchByIdentity
      );
      return true;
    }
    if (searchByIndex || searchByIdentity) {
      return yield* releaseFail(
        "CONTENT_RELEASE_CONFLICT",
        `Quran snapshot ${snapshotId} has an orphaned search row.`
      );
    }
    yield* writer.table(quranRowsTable).insert(stored).pipe(Effect.orDie);
    if (searchStored !== null) {
      yield* writer
        .table(quranSearchTable)
        .insert(searchStored)
        .pipe(Effect.orDie);
    }
    return false;
  }
);
