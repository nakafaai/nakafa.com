/**
 * An arrow of energy flowing through a scene: a glowing shaft as thick as the
 * flux it carries, a cone at its head, and beads of light riding it from
 * tail to head so the flow reads as moving.
 */

/** The head's length and its base's radius, as multiples of the shaft's radius. */
export const HEAD = { long: 3.4, wide: 2.3 } as const;

/** The most of an arrow's length its head may take. */
const HEAD_SHARE = 0.4;

/** How far along the shaft one bead runs in a second, in metres. */
export const BEAD_PACE = 0.12;

/** How long a head an arrow of `length` with a shaft of `radius` has. */
export function headLength(radius: number, length: number) {
  return Math.min(radius * HEAD.long, length * HEAD_SHARE);
}

/** The head's outline turned on its axis, its base on y = 0 and its tip `long` up. */
export function headOutline(radius: number, long: number) {
  return [
    [0, 0],
    [radius * HEAD.wide, 0],
    [0, long],
  ] as const;
}

/**
 * How far along a shaft of `run` metres bead `index` of `count` is after
 * `travel` metres of flow: the beads keep an even spacing and each starts
 * again at the tail when it reaches the head.
 */
export function beadAt(
  travel: number,
  index: number,
  count: number,
  run: number
) {
  if (run <= 0) {
    return 0;
  }
  const share = (travel / run + index / count) % 1;
  return (share < 0 ? share + 1 : share) * run;
}
