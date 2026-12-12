import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import contentIndexTable from "@repo/backend/confect/_generated/tables/contentIndex";
import { reconcileModel } from "@repo/backend/confect/contentRelease/models/reconcile";
import { Effect } from "effect";

/** Reconciles search slots through their native content and locale ordering. */
export const reconcileSearchModel = Effect.fn(
  "contentRelease.reconcileSearchModel"
)(function* (build: Docs["contentModelBuilds"]) {
  const writer = yield* DatabaseWriter;
  const sourceSlot = build.slots.searchBaseSlot;
  const targetSlot = build.slots.searchTargetSlot;
  const query = (yield* DatabaseReader).table(contentIndexTable);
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
        .table(contentIndexTable)
        .insert({
          ...fields,
          slot: targetSlot,
        })
        .pipe(Effect.orDie, Effect.asVoid),
    replace: (target, { _creationTime, _id, ...fields }) =>
      writer
        .table(contentIndexTable)
        .replace(target._id, {
          ...fields,
          slot: targetSlot,
        })
        .pipe(Effect.orDie),
    remove: (target) => writer.table(contentIndexTable).delete(target._id),
  });
});
