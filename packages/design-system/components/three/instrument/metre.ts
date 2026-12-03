import { ruleMarks } from "@repo/design-system/components/three/print/rule";
import type { Sheet } from "@repo/design-system/components/three/print/sheet";
import { words } from "@repo/design-system/components/three/print/sheet";
import { Array as Arr, HashSet } from "effect";

/**
 * Dimensions of a flat classroom hardwood metre rule lying on a desk, in metres.
 * The graduated scale spans exact `0` to `length` between the outer faces of
 * its brass end caps.
 */
export const STICK = {
  /** Length of the brass end-cap ferrule at each end. */
  cap: 0.011,
  /** Thickness of the hardwood bar. */
  thick: 0.006,
  /** Width of the hardwood bar across its printed face. */
  wide: 0.032,
} as const;

/**
 * Builds the top-face graduation sheet for a flat hardwood metre rule `length`
 * metres long: short marks every centimetre along the far edge, long numbered
 * marks every ten centimetres (`0, 10, ..., 100`), and the unit legend.
 *
 * @param length - Total length of the metre rule, in metres
 * @param ink - Colour of the printed graduation ink
 * @param format - Locale-aware number formatter
 */
export function stickSheet(
  length: number,
  ink: string,
  format: (value: number, digits: number) => string
): Sheet {
  const centimetres = Math.round(length * 100);
  const edge = STICK.wide / 2;
  const endLabels = HashSet.make(format(0, 0), format(centimetres, 0));
  const ticks = Arr.filter(
    ruleMarks(
      {
        from: [-length / 2, edge],
        scale: { from: 0, major: 10, minor: 1, to: centimetres },
        side: -1,
        to: [length / 2, edge],
      },
      format,
      {
        ink,
        major: 0.011,
        minor: 0.0065,
        size: 0.0085,
        width: 0.001,
      }
    ),
    (mark) => mark.kind !== "text" || !HashSet.has(endLabels, mark.text)
  );
  return {
    height: STICK.wide,
    marks: [
      ...ticks,
      words({
        align: "start",
        at: [-length / 2 + 0.035, -STICK.wide * 0.3],
        ink,
        size: 0.0065,
        text: "cm",
        weight: 700,
      }),
    ],
    width: length,
  };
}
