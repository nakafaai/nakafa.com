import { Schema } from "effect";
import type p5 from "p5";

/**
 * A town map seen straight down from a drone, as the map sketches lay it on
 * their canvas: metres east and north become canvas points, north up and
 * metres square.
 */

/** How metres east and north map onto the canvas: the canvas point of the origin and pixels per metre. */
const PlanSchema = Schema.Struct({
  originX: Schema.Finite,
  originY: Schema.Finite,
  scale: Schema.Finite,
});
export type Plan = typeof PlanSchema.Type;

/** The canvas point of a place east and north of the origin, north up. */
export function planPoint(
  plan: Plan,
  place: { readonly east: number; readonly north: number }
) {
  return {
    x: plan.originX + place.east * plan.scale,
    y: plan.originY - place.north * plan.scale,
  };
}

/**
 * Fits a box of places, in metres, into the canvas with a margin, keeping
 * north up and metres square.
 */
export function fitPlan(
  sketch: p5,
  box: {
    readonly east: readonly [number, number];
    readonly north: readonly [number, number];
  },
  margin: number
) {
  const wide = Math.max(box.east[1] - box.east[0], 1);
  const tall = Math.max(box.north[1] - box.north[0], 1);
  const scale = Math.min(
    (sketch.width - 2 * margin) / wide,
    (sketch.height - 2 * margin) / tall
  );
  return {
    originX: (sketch.width - wide * scale) / 2 - box.east[0] * scale,
    originY: (sketch.height + tall * scale) / 2 + box.north[0] * scale,
    scale,
  };
}
