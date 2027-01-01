import { markLength } from "@repo/design-system/components/three/instrument/scale";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Array as Arr, Option } from "effect";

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

/** One inch, in millimetres. */
const INCH = 25.4;

/** How many marks an inch is divided into on the inch edge. */
const INCH_PARTS = 16;

/** The marks that end an inch, a half, a quarter and an eighth: the sixteenths they fall on, and their lengths in millimetres. */
const INCH_TIERS = [
  [16, 5.4],
  [8, 4.4],
  [4, 3.4],
  [2, 2.6],
] as const;

/** How long the mark at an odd sixteenth of an inch is, in millimetres. */
const SIXTEENTH_TICK = 1.8;

/** How long the mark at one sixteenth of an inch is: longer the coarser the fraction it ends. */
function inchMarkLength(sixteenth: number) {
  return Option.match(
    Arr.findFirst(INCH_TIERS, ([part]) => sixteenth % part === 0),
    { onNone: () => SIXTEENTH_TICK, onSome: ([, length]) => length }
  );
}

/**
 * Engraved inch graduation marks running up the right edge of the blade
 * (x = `SQUARE.bladeWidth`) from 0 to as many sixteenths of an inch as fit
 * under `lengthMm`, growing leftward into the blade on the front face.
 */
export function squareInchMarks(lengthMm: number): readonly Placement[] {
  const count = Math.floor((lengthMm / INCH) * INCH_PARTS);
  return Arr.makeBy(count + 1, (sixteenth) => {
    const length = inchMarkLength(sixteenth);
    const width = sixteenth % INCH_PARTS === 0 ? 0.2 : 0.15;
    return {
      position: [
        SQUARE.bladeWidth - length / 2,
        (sixteenth * INCH) / INCH_PARTS,
        INK_DEPTH / 2,
      ],
      scale: [length, width, INK_DEPTH],
    };
  });
}

/**
 * Engraved upright inch numerals beside every whole-inch mark on the right
 * edge (`0, 1, 2, ...`), up to the last inch under `lengthMm`. The 0 numeral
 * sits slightly above the bench line, as on the millimetre edge.
 */
export function squareInchNumerals(lengthMm: number) {
  const count = Math.floor(lengthMm / INCH) + 1;
  return Arr.makeBy(count, (inch) => ({
    at: [
      SQUARE.bladeWidth - 7.6,
      inch === 0 ? 1.5 : inch * INCH,
      INK_DEPTH + 0.02,
    ] as const,
    text: `${inch}`,
    value: inch,
  }));
}
