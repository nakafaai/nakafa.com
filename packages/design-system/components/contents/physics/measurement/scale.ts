/**
 * Painting helpers the measurement sketches share: tick tiers for a scale.
 * Every number a scale carries is written in the card, never on the canvas.
 */

/**
 * The length of the mark at `index` on a scale whose every `major`th mark is
 * long and every `minor`th one middle: `long`, `middle` or `short`.
 */
export function tier(
  index: number,
  every: readonly [major: number, minor: number],
  lengths: readonly [long: number, middle: number, short: number]
) {
  if (index % every[0] === 0) {
    return lengths[0];
  }
  if (index % every[1] === 0) {
    return lengths[1];
  }
  return lengths[2];
}
