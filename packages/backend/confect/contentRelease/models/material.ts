import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import materialBucketsTable from "@repo/backend/confect/_generated/tables/materialBuckets";
import materialCatalogTable from "@repo/backend/confect/_generated/tables/materialCatalog";
import { reconcileModel } from "@repo/backend/confect/contentRelease/models/reconcile";
import { Effect } from "effect";

/** Reconciles material catalogs and partitions through their native indexes. */
export const reconcileMaterialModel = Effect.fn(
  "contentRelease.reconcileMaterialModel"
)(function* (build: Docs["contentModelBuilds"]) {
  const writer = yield* DatabaseWriter;
  const sourceSlot = build.slots.materialBaseSlot;
  const targetSlot = build.slots.materialTargetSlot;
  if (build.phase === "materialCatalog") {
    const query = (yield* DatabaseReader).table(materialCatalogTable);
    return yield* reconcileModel({
      build,
      source: query.stream("by_slot_and_contentKey_and_appLocale", (index) =>
        index.eq("slot", sourceSlot)
      ),
      target: query.stream("by_slot_and_contentKey_and_appLocale", (index) =>
        index.eq("slot", targetSlot)
      ),
      sourceSlot,
      targetSlot,
      position: (row) => [row.contentKey, row.appLocale],
      insert: ({ _creationTime, _id, ...fields }) =>
        writer
          .table(materialCatalogTable)
          .insert({
            ...fields,
            slot: targetSlot,
          })
          .pipe(Effect.orDie, Effect.asVoid),
      replace: (target, { _creationTime, _id, ...fields }) =>
        writer
          .table(materialCatalogTable)
          .replace(target._id, {
            ...fields,
            slot: targetSlot,
          })
          .pipe(Effect.orDie),
      remove: (target) => writer.table(materialCatalogTable).delete(target._id),
    });
  }
  const query = (yield* DatabaseReader).table(materialBucketsTable);
  return yield* reconcileModel({
    build,
    source: query.stream("by_slot_and_appLocale_and_bucket", (index) =>
      index.eq("slot", sourceSlot)
    ),
    target: query.stream("by_slot_and_appLocale_and_bucket", (index) =>
      index.eq("slot", targetSlot)
    ),
    sourceSlot,
    targetSlot,
    position: (row) => [row.appLocale, row.bucket],
    insert: ({ _creationTime, _id, ...fields }) =>
      writer
        .table(materialBucketsTable)
        .insert({
          ...fields,
          slot: targetSlot,
        })
        .pipe(Effect.orDie, Effect.asVoid),
    replace: (target, { _creationTime, _id, ...fields }) =>
      writer
        .table(materialBucketsTable)
        .replace(target._id, {
          ...fields,
          slot: targetSlot,
        })
        .pipe(Effect.orDie),
    remove: (target) => writer.table(materialBucketsTable).delete(target._id),
  });
});
