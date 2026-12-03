import { mix } from "@repo/design-system/components/contents/physics/canvas/paint";
import { getColor } from "@repo/design-system/lib/color";
import { CAR_COLORS } from "@repo/design-system/lib/material/car";

/**
 * Painting helpers the measurement sketches share: tick tiers for a scale and
 * the brushed steel most instruments are made of. Every number a scale carries
 * is written in the card, never on the canvas.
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

/**
 * The gradient of a polished steel bar lit from above: a bright edge, a
 * darker band where it turns away, and a soft reflection of the bench.
 */
export function steelStops(shade = 0) {
  const light = mix(CAR_COLORS.chrome, CAR_COLORS.castIron, shade);
  const dark = mix(CAR_COLORS.castIron, getColor("ZINC", 900), shade);
  return [
    [0, mix(light, getColor("WHITE"), 0.55)],
    [0.18, light],
    [0.55, mix(light, dark, 0.55)],
    [0.82, dark],
    [1, mix(dark, light, 0.35)],
  ] as const;
}
