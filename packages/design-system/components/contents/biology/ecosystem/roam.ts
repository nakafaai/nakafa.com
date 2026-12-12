import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { growSward } from "@repo/design-system/components/three/flora/habit";
import { Array as Arr } from "effect";

/**
 * The stretch of rice field the card shows, in metres: three plots 3 m wide
 * side by side, 6.4 m deep, with an earthen bund between each pair.
 */
export const PADDY = { deep: 6.4, plot: 3, plots: 3 } as const;

/** The rice is planted in hills 25 cm apart each way. */
const HILL = 0.25;

/** How far a rat's home spot keeps from the field's edge, in metres: more than it scurries either way, so it never leaves the field. */
const MARGIN = 0.4;

/** Where the bunds run, along the depth of the field, between the plots. */
export const BUNDS = Arr.map(
  Arr.range(1, PADDY.plots - 1),
  (index) => (index - PADDY.plots / 2) * PADDY.plot
);

/**
 * A bund's section: half its width at the foot and its height, in metres,
 * and how square its shoulders are (2 is an ellipse).
 */
export const BUND = { half: 0.2, high: 0.16, square: 2.6 } as const;

/**
 * How high the ground stands at `x` across the field, in metres: up a
 * bund's flank or on its crest, or on the field's floor between them, so a
 * rat that crosses a bund runs over it.
 */
export function groundAt(x: number) {
  return Arr.reduce(BUNDS, 0, (high, bund) => {
    const share = Math.abs(x - bund) / BUND.half;
    if (share >= 1) {
      return high;
    }
    const rise = BUND.high * (1 - share ** BUND.square) ** (1 / BUND.square);
    return Math.max(high, rise);
  });
}

/**
 * The leaves of every rice hill in the field, as `LEAF_STRIDE` numbers each:
 * young rice at tillering, a tuft of a dozen leaves about 30 cm long, in rows
 * that stop short of the bunds.
 */
export function riceLeaves() {
  const across = Math.floor(PADDY.plot / HILL) - 1;
  const deep = Math.floor(PADDY.deep / HILL);
  return Arr.flatMap(Arr.range(0, PADDY.plots - 1), (plot) =>
    Arr.flatMap(Arr.range(0, across - 1), (column) =>
      Arr.flatMap(Arr.range(0, deep - 1), (row) => {
        const seed = plot * 10_000 + column * 100 + row;
        const x =
          (plot - PADDY.plots / 2) * PADDY.plot +
          HILL * (column + 1) +
          (chanceAt(seed, 1, 17) - 0.5) * 0.03;
        const z =
          -PADDY.deep / 2 +
          HILL * (row + 0.5) +
          (chanceAt(seed, 2, 17) - 0.5) * 0.03;
        const tuft = growSward({ blade: 0.4, count: 14, radius: 0.07, seed });
        return Arr.map(tuft, (value, index) => {
          const slot = index % 11;
          if (slot === 0) {
            return value + x;
          }
          return slot === 2 ? value + z : value;
        });
      })
    )
  );
}

/** A rat's home spot, from 0 to 1 across and along the field. */
function homeOf(rat: number) {
  return { across: chanceAt(rat, 1, 23), along: chanceAt(rat, 2, 23) };
}

/**
 * Where rat `rat` is across the field, in metres, `year` years into the
 * run: it scurries back and forth around its own spot between the rows, a
 * few tens of centimetres each way.
 */
export function ratX(rat: number, year: number) {
  const width = PADDY.plot * PADDY.plots - 2 * MARGIN;
  return (
    -width / 2 + homeOf(rat).across * width + 0.22 * Math.sin(year * 6 + rat)
  );
}

/** Where rat `rat` is along the field, in metres, `year` years into the run. */
export function ratZ(rat: number, year: number) {
  const deep = PADDY.deep - 2 * MARGIN;
  return -deep / 2 + homeOf(rat).along * deep + 0.3 * Math.cos(year * 5 + rat);
}

/** Which way rat `rat` faces, as a turn about the vertical, along the way it runs. */
export function ratHeading(rat: number, year: number) {
  const vx = 0.22 * 6 * Math.cos(year * 6 + rat);
  const vz = -0.3 * 5 * Math.sin(year * 5 + rat);
  return -Math.atan2(vz, vx);
}

/** The circle owl `owl` glides round, in metres, and how fast. */
function circleOf(owl: number) {
  const reachX = (PADDY.plot * PADDY.plots) / 2 - 1;
  const reachZ = PADDY.deep / 2 - 1;
  return {
    height: 1.3 + chanceAt(owl, 3, 29) * 0.9,
    pace: 1.2 + chanceAt(owl, 4, 29),
    start: chanceAt(owl, 5, 29) * 2 * Math.PI,
    x: (chanceAt(owl, 6, 29) * 2 - 1) * reachX,
    z: (chanceAt(owl, 7, 29) * 2 - 1) * reachZ,
  };
}

/** How far round its circle owl `owl` has glided, in radians. */
function turnOf(owl: number, year: number) {
  const circle = circleOf(owl);
  return year * circle.pace + circle.start;
}

/** Where owl `owl` glides over the field, in metres, `year` years in: across, high and along. */
export function owlX(owl: number, year: number) {
  return circleOf(owl).x + Math.cos(turnOf(owl, year)) * 0.9;
}
export function owlY(owl: number) {
  return circleOf(owl).height;
}
export function owlZ(owl: number, year: number) {
  return circleOf(owl).z + Math.sin(turnOf(owl, year)) * 0.7;
}

/** Which way owl `owl` faces as it glides round, as a turn about the vertical. */
export function owlHeading(owl: number, year: number) {
  const turn = turnOf(owl, year);
  return -Math.atan2(Math.cos(turn) * 0.7, -Math.sin(turn) * 0.9);
}

/** How far an owl banks into its turn, in radians. */
export const OWL_BANK = 0.3;
