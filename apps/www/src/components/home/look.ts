import type { RecentlyViewedSubject } from "@repo/backend/confect/lib/validators/recent";
import { getLessonIcons } from "@repo/contents/curriculum/lesson";
import { getTileLooks } from "@repo/design-system/lib/look";
import { Array as Arr, Tuple } from "effect";

/**
 * The icon and the turn of the tile of each lesson row of the home's Continue
 * learning list, so that two lessons of the list never share an icon or a
 * blend, even when they belong to one subject. A lesson starts from the icon
 * its own id points at in the family of its subject, so it keeps its look from
 * visit to visit.
 *
 * The families hold many icons that a row never needs, so the home loader
 * imports this module dynamically on demand, keeping the icon families out of
 * every page's first JavaScript bundle.
 *
 * @param materials - The rows of the list, in the order they show
 * @returns One look per row, in the same order
 */
export function getMaterialLooks(
  materials: readonly Pick<
    RecentlyViewedSubject,
    "content_id" | "materialDomain"
  >[]
) {
  return getTileLooks(
    Arr.map(materials, (material) =>
      Tuple.make(getLessonIcons(material.materialDomain), material.content_id)
    )
  );
}
