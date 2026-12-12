import { Array as Arr } from "effect";

/**
 * The bands of a flow chart of energy, a Sankey chart, laid in the plane
 * z = 0: each band runs from one point to another as thick, measured
 * straight up and down, as the energy it carries, and bends between
 * different heights along an S so it leaves and lands level.
 */

/** A point in the chart's plane, as x and y. */
export type Spot = readonly [number, number];

/** How many steps a band's bend is drawn in. */
const STEPS = 24;

/** Smooths a share from 0 to 1 so a band leaves and lands level. */
export function ease(share: number) {
  return share * share * (3 - 2 * share);
}

/**
 * The outline of a band whose top edge runs from `from` to `to`, `thick`
 * deep below it all the way: along its top and back along its bottom, ready
 * to be filled as one closed shape.
 */
export function bandOutline(from: Spot, to: Spot, thick: number) {
  const top = Arr.makeBy(STEPS + 1, (step) => {
    const share = step / STEPS;
    return [
      from[0] + (to[0] - from[0]) * share,
      from[1] + (to[1] - from[1]) * ease(share),
    ] as const;
  });
  const bottom = Arr.map(Arr.reverse(top), ([x, y]) => [x, y - thick] as const);
  return [...top, ...bottom] as const;
}
