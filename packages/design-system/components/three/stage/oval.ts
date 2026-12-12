import { Array as Arr } from "effect";

/** A place on the ground: across and along, in scene units. */
type Place = readonly [x: number, z: number];

/**
 * The places of a stadium oval around the middle: two bends of `radius`
 * about centres `straight` apart on x, joined by two straights, as a closed
 * path of `steps` legs on each bend. It runs the way a circle path does, so
 * a band laid on it with a positive offset lies inside it.
 *
 * @param straight - How long each straight is, between the bend centres
 * @param radius - How far the path stays from the bend centres
 * @param steps - How many legs each bend is drawn with
 */
export function ovalPath(straight: number, radius: number, steps: number) {
  const half = straight / 2;
  const bend = (centre: number, start: number) =>
    Arr.makeBy(steps + 1, (index): Place => {
      const angle = start + (index / steps) * Math.PI;
      return [centre + radius * Math.cos(angle), radius * Math.sin(angle)];
    });
  return Arr.appendAll(bend(half, -Math.PI / 2), bend(-half, Math.PI / 2));
}
