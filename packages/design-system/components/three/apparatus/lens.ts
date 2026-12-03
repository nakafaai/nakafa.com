import { Schema } from "effect";

/** Which side a close view looks from: straight in front (+z) or down from above (+y). */
const LensFromSchema = Schema.Literals(["front", "top"]);
export type LensFrom = typeof LensFromSchema.Type;

/**
 * A close view: a small framed picture beside the apparatus that shows one
 * part of it magnified, as a textbook figure shows the meniscus of a
 * burette in a circle beside the whole burette. The view looks straight at
 * a point from in front or down from above, and shows a span of the subject
 * from its bottom edge to its top. Every length is in metres.
 */
export const LENS = {
  /** The view's field of view, top to bottom, in degrees: long, so the subject is seen nearly square on. */
  fov: 16,
  /** The frame's border, as a share of the picture's side. */
  frame: 0.05,
  /** The picture's side, in pixels. */
  pixels: 768,
} as const;

/**
 * Where the camera of a close view stands, how it turns, and how far it sees,
 * for a view that centres on `look` and shows `span` metres of the subject
 * from its bottom edge to its top.
 *
 * @param look - The point the view centres on
 * @param span - How much of the subject the view shows, top to bottom
 * @param from - Which side the camera looks from: `"front"` (+z) or `"top"` (+y)
 */
export function lensOf(
  look: readonly [number, number, number],
  span: number,
  from: LensFrom = "front"
) {
  const distance = span / 2 / Math.tan(((LENS.fov / 2) * Math.PI) / 180);
  return {
    camera:
      from === "top"
        ? ([look[0], look[1] + distance, look[2]] as const)
        : ([look[0], look[1], look[2] + distance] as const),
    far: distance * 4,
    near: distance / 4,
    rotation:
      from === "top" ? ([-Math.PI / 2, 0, 0] as const) : ([0, 0, 0] as const),
  };
}
