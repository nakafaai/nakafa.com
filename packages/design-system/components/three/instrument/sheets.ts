/**
 * Pure geometry and texture-repeat helpers for a stack (ream) of paper sheets
 * measured in millimetres beside a vertical rule. Every sheet edge aligns 1:1
 * with `sheetThickness` so a close-up magnifier shows individual sheets next
 * to millimetre graduations.
 */

/** Footprint of the benchtop paper stack, in millimetres. */
export const REAM_SIZE = { deep: 68, wide: 92 } as const;

/** How many individual paper sheets are painted across one vertical tile of the side-edge texture. */
export const SHEETS_PER_TILE = 20;

/** Total physical height of `sheets` sheets of paper, each `sheetThickness` mm thick, in mm. */
export function reamHeight(sheets: number, sheetThickness: number) {
  return sheets * sheetThickness;
}

/**
 * Vertical texture repeat factor for a stack `heightMm` tall so that each
 * painted sheet band measures exactly `sheetThickness` millimetres.
 */
export function reamEdgeRepeat(heightMm: number, sheetThickness: number) {
  return heightMm / (SHEETS_PER_TILE * sheetThickness);
}

/**
 * Target vertical centre of a close-up magnifier spanning `spanMm` millimetres
 * around a paper stack `heightMm` tall. For very thin stacks, clamps the look
 * point slightly above the bench so the 0 mm datum and benchtop stay framed
 * cleanly at the lower third of the magnifier instead of empty space below 0.
 */
export function reamInsetHeight(heightMm: number, spanMm: number) {
  return Math.max(heightMm, spanMm * 0.34);
}
