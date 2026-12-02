import type { MaterialLessonProjection } from "@nakafa/aksara-contracts/projection/material";
import { Array as Arr, Order, Schema } from "effect";
import type { MaterialPlacement } from "@/lib/content/material/navigation";

/** Maximum sibling lessons linked directly from one lesson page. */
const MAX_SIBLING_LINKS = 6;

const MaterialLessonLinkSchema = Schema.Struct({
  description: Schema.optionalKey(Schema.String),
  publicPath: Schema.String,
  title: Schema.String,
});

const MaterialCurriculumLinkSchema = Schema.Struct({
  hash: Schema.String,
  label: Schema.String,
  publicPath: Schema.String,
  trail: Schema.String,
});

const MaterialLinksSchema = Schema.Struct({
  curricula: Schema.Array(MaterialCurriculumLinkSchema),
  siblings: Schema.Array(MaterialLessonLinkSchema),
  topic: Schema.Struct({
    publicPath: Schema.String,
    title: Schema.String,
  }),
});

/** Contextual internal links rendered on one published material lesson page. */
export type MaterialLinksData = typeof MaterialLinksSchema.Type;

/** Orders signed lesson projections by authored order and canonical path. */
const compareMaterialLesson = Order.combine(
  Order.mapInput(
    Order.Number,
    (lesson: MaterialLessonProjection) => lesson.order
  ),
  Order.mapInput(
    Order.String,
    (lesson: MaterialLessonProjection) => lesson.publicPath
  )
);

/** Projects signed lesson projections into canonically ordered link entries. */
export function orderMaterialLessons(
  lessons: readonly MaterialLessonProjection[]
): readonly (typeof MaterialLessonLinkSchema.Type)[] {
  return Arr.map(Arr.sort(lessons, compareMaterialLesson), (lesson) => ({
    ...(lesson.metadata.description === undefined
      ? {}
      : { description: lesson.metadata.description }),
    publicPath: lesson.publicPath,
    title: lesson.metadata.title,
  }));
}

/**
 * Projects verified curriculum placements into deduplicated internal link rows,
 * keeping the caller's priority order.
 */
export function toMaterialPlacementLinks(
  placements: readonly MaterialPlacement[]
): readonly (typeof MaterialCurriculumLinkSchema.Type)[] {
  const unique = Arr.dedupeWith(
    placements,
    (left, right) =>
      left.context.programKey === right.context.programKey &&
      left.context.nodeKey === right.context.nodeKey
  );
  return Arr.map(unique, (placement) => ({
    hash: placement.hash,
    label: placement.label,
    publicPath: placement.parent.publicPath,
    trail: Arr.join(
      Arr.map(placement.trail, ({ label }) => label),
      " / "
    ),
  }));
}

/**
 * Builds contextual internal links for one published lesson: its parent topic
 * pillar hub, up to six sibling lessons in canonical order, and the curricula
 * where the lesson is placed.
 */
export function buildMaterialLinks({
  placements,
  route,
  siblings,
}: {
  readonly placements: readonly MaterialPlacement[];
  readonly route: Pick<
    MaterialLessonProjection,
    "parentPath" | "publicPath" | "topicTitle"
  >;
  readonly siblings: readonly MaterialLessonProjection[];
}): MaterialLinksData {
  const ordered = orderMaterialLessons(
    Arr.filter(siblings, (sibling) => sibling.publicPath !== route.publicPath)
  );
  return {
    curricula: toMaterialPlacementLinks(placements),
    siblings: Arr.take(ordered, MAX_SIBLING_LINKS),
    topic: {
      publicPath: route.parentPath,
      title: route.topicTitle,
    },
  };
}
