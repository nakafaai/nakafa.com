import { straightMarks } from "@repo/design-system/components/three/instrument/scale";
import { Array as Arr } from "effect";

/**
 * A flexible yellow steel tape measure laid face up on the bench, graduated
 * in whole centimetres from 0 to `length`. Every length is in millimetres,
 * matching `Rule` and `Caliper` under `MILLIMETRE`.
 */
export const TAPE = {
  /** How deep the riveted steel end hook reaches past the blade's zero face. */
  hookDrop: 8,
  /** How thick the riveted steel end hook plate is. */
  hookThick: 1.1,
  /** How far the riveted reinforcement tang runs back along the blade. */
  tang: 14,
  /** How far the yellow blade runs past its last centimetre mark into the case. */
  tail: 12,
  /** Width of the tape blade across its scale face. */
  tall: 25,
  /** Thickness of the enamelled steel blade. */
  thick: 0.7,
  /** Compact coiled tape housing dimensions at the far end of the blade. */
  caseDepth: 34,
  caseHeight: 30,
  caseWidth: 36,
} as const;

/**
 * Graduation marks along the tape's far edge, one mark every whole
 * centimetre, longer at every fifth and tenth centimetre.
 *
 * @param length - How far the tape's graduated stretch runs, in centimetres
 */
export function tapeMarks(length: number) {
  return straightMarks({
    count: length + 1,
    direction: -1,
    edge: 0,
    every: [10, 5],
    face: TAPE.thick,
    lengths: [8.5, 6.2, 4.4],
    start: 0,
    step: 10,
    width: 0.42,
  });
}

/**
 * Centimetre numerals printed below each whole-centimetre mark so both the
 * full-length view and a close-up magnifier read whole centimetres cleanly.
 *
 * @param length - How far the tape's graduated stretch runs, in centimetres
 */
export function tapeNumerals(length: number) {
  return Arr.makeBy(length + 1, (centimetre) => ({
    at: [centimetre * 10, -12.6, TAPE.thick + 0.02] as const,
    major: centimetre % 5 === 0,
    text: `${centimetre}`,
  }));
}

/**
 * Where the tape blade and its coiled housing stand, in millimetres from
 * the zero hook face.
 *
 * @param length - How far the tape's graduated stretch runs, in centimetres
 */
export function tapeSpan(length: number) {
  const bladeLength = length * 10 + TAPE.tail;
  return {
    bladeCenter: bladeLength / 2,
    bladeLength,
    caseCenter: bladeLength + TAPE.caseWidth / 2 - 4,
    end: bladeLength + TAPE.caseWidth - 4,
  };
}
