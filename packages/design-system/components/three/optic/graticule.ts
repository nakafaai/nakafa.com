import { Array as Arr } from "effect";

/**
 * Pure geometry and calibration math for a circular bright-field microscope
 * eyepiece reticle. Coordinates live in reticle units where the circular field
 * stop has radius `RETICLE_RADIUS` centred at the origin, the engraved scale
 * spans `RETICLE_SPAN` of the field diameter, and a vertical specimen is
 * aligned with its left edge on `RETICLE_ANCHOR` so divisions read cleanly off
 * the graduated scale.
 */

/** Radius of the circular illuminated bright-field aperture, in reticle units. */
export const RETICLE_RADIUS = 1;

/** Fraction of the circular field diameter covered by the engraved eyepiece scale. */
export const RETICLE_SPAN = 0.84;

/** Reticle division where the specimen's left edge aligns for direct reading. */
export const RETICLE_ANCHOR = 35;

/** Subtle out-of-focus background dust specks: [x, y, radius] in field-radius fractions. */
export const RETICLE_DUST = [
  [-0.56, -0.38, 0.042],
  [0.44, -0.58, 0.028],
  [0.62, 0.34, 0.052],
  [-0.34, 0.56, 0.034],
  [0.18, 0.68, 0.024],
] as const;

/** Length of one reticle division in reticle units for a scale of `divisions` steps. */
export function reticleDivisionWidth(divisions: number) {
  return (2 * RETICLE_RADIUS * RETICLE_SPAN) / divisions;
}

/** Tick height at `index`, in reticle units: tallest every tenth, medium every fifth. */
export function reticleTickLength(index: number) {
  if (index % 10 === 0) {
    return 0.135;
  }
  return index % 5 === 0 ? 0.095 : 0.055;
}

/**
 * All tick marks along the horizontal eyepiece scale from 0 through `divisions`,
 * each with its horizontal coordinate, height above the baseline, and major flag.
 */
export function reticleTicks(divisions: number) {
  const step = reticleDivisionWidth(divisions);
  const start = -RETICLE_RADIUS * RETICLE_SPAN;
  return Arr.makeBy(divisions + 1, (index) => ({
    index,
    major: index % 10 === 0,
    tall: reticleTickLength(index),
    x: start + index * step,
  }));
}

/**
 * Placement of a cylindrical vertical specimen of physical `diameter` (in um)
 * seen through an eyepiece whose scale resolves `division` um per step across
 * `divisions` total divisions, with its left edge on `anchorDivision`.
 */
export function specimenPlacement({
  anchorDivision = RETICLE_ANCHOR,
  diameter,
  division,
  divisions,
}: {
  readonly anchorDivision?: number;
  readonly diameter: number;
  readonly division: number;
  readonly divisions: number;
}) {
  const step = reticleDivisionWidth(divisions);
  const start = -RETICLE_RADIUS * RETICLE_SPAN;
  const spanDivisions = diameter / division;
  const leftX = start + anchorDivision * step;
  const width = spanDivisions * step;
  const rightX = leftX + width;
  return {
    centerX: leftX + width / 2,
    leftX,
    rightX,
    spanDivisions,
    width,
  };
}
