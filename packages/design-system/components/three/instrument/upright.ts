import { markLength } from "@repo/design-system/components/three/instrument/scale";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Array as Arr } from "effect";

/**
 * Pure dimensions and graduation placement math for a machinist's vertical
 * stainless-steel height rule (try-square). All coordinates are in millimetres
 * with the zero datum flush on the bench (y = 0), the graduated left edge at
 * x = 0, and the front scale face at z = 0.
 */

/** Dimensions of the vertical steel blade and its heavy cast base shoe, in millimetres. */
export const SQUARE = {
  bladeThick: 1.4,
  bladeWidth: 24,
  footDeep: 26,
  footTall: 14,
  footWide: 32,
  topMargin: 6,
} as const;

/** Lengths of the 10 mm, 5 mm, and 1 mm ticks growing rightward from x = 0, in millimetres. */
const TICK_LENGTHS = [5.4, 3.8, 2.4] as const;

/** How far the ink stands proud of the front blade face, in millimetres. */
const INK_DEPTH = 0.03;

/**
 * Engraved millimetre graduation marks running vertically along the left edge
 * (x = 0) of the steel blade from 0 mm up to `lengthMm` mm, growing rightward
 * into the blade body on the front face (z = 0).
 */
export function squareScaleMarks(lengthMm: number): readonly Placement[] {
  return Arr.makeBy(lengthMm + 1, (millimetre) => {
    const length = markLength(millimetre, [10, 5], TICK_LENGTHS);
    const width = millimetre % 10 === 0 ? 0.2 : 0.15;
    return {
      position: [length / 2, millimetre, INK_DEPTH / 2],
      scale: [length, width, INK_DEPTH],
    };
  });
}

/**
 * Engraved upright millimetre numerals placed every 10 mm beside the major
 * ticks (`0, 10, 20, ..., lengthMm`). The 0 numeral sits slightly above the
 * bench line so its descender stays cleanly on the steel face.
 */
export function squareNumerals(lengthMm: number) {
  const count = Math.floor(lengthMm / 10) + 1;
  return Arr.makeBy(count, (index) => {
    const value = index * 10;
    return {
      at: [7.6, value === 0 ? 1.5 : value, INK_DEPTH + 0.02] as const,
      text: `${value}`,
      value,
    };
  });
}
