import type { Year } from "@repo/design-system/components/contents/biology/climate/budget";
import { BUDGET } from "@repo/design-system/components/contents/biology/climate/budget";
import { Array as Arr, Option } from "effect";

/** The tub is empty at 250 ppm and full to its lip at 600 ppm. */
const TANK = { empty: 250, full: 600 } as const;

/**
 * The outside of a freestanding enamelled soaking tub, turned about its
 * upright axis, in metres across its width before it is drawn out to its
 * length: a narrow foot that swells into a straight upright wall and a rim
 * 66 cm above the floor, as a cast-iron bath stands on its four short feet.
 */
export const SHELL = [
  [0, 0.14],
  [0.25, 0.14],
  [0.32, 0.165],
  [0.362, 0.23],
  [0.375, 0.3],
  [0.375, 0.66],
] as const;

/** The enamelled iron wall, 2.2 cm thick; its floor is half as thick again. */
export const WALL = 0.022;

/** A bath 1.7 m long and 75 cm wide: its width is drawn out this many times along its length. */
export const STRETCH = 1.7 / 0.75;

/** The top of the glazed floor inside the tub. */
const FLOOR = SHELL[0][1] + WALL * 1.5;

/** The highest the water stands: just under the rounded lip. */
const LIP = SHELL[5][1] - WALL;

/** How wide a stream runs per GtC a year, in metres of radius. */
const STREAM_PER_GTC = 0.0016;

/** The thinnest stream drawn, so a trickle still shows. */
const TRICKLE = 0.0025;

/** Holds a share to [0, 1]. */
function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

/** How full the tub is at a CO2 `level` in ppm, from 0 when empty to 1 at the lip. */
export function fillOf(level: number) {
  return clamp((level - TANK.empty) / (TANK.full - TANK.empty));
}

/** The height of the water's surface above the floor at a CO2 `level` in ppm. */
export function surfaceOf(level: number) {
  return FLOOR + (LIP - FLOOR) * fillOf(level);
}

/** The height of the line the tub carries at the CO2 level before industry. */
export const MARK = surfaceOf(BUDGET.preindustrial);

/**
 * How far the glaze inside the tub stands from its axis at height `y`,
 * across its width: the outside at that height less the wall, measured
 * level, so where the wall slopes the inside lies farther in. Below the
 * floor it is nothing.
 */
export function insideAt(y: number) {
  if (y <= FLOOR) {
    return 0;
  }
  const leg = Arr.findFirst(
    Arr.zip(SHELL, Arr.drop(SHELL, 1)),
    ([, [, top]]) => y <= top
  );
  return Option.match(leg, {
    onNone: () => SHELL[5][0] - WALL,
    onSome: ([[r0, y0], [r1, y1]]) => {
      const t = (y - y0) / (y1 - y0);
      const level = Math.abs(y1 - y0) / Math.hypot(r1 - r0, y1 - y0);
      return Math.max(0, r0 + (r1 - r0) * t - WALL / Math.max(level, 0.2));
    },
  });
}

/** The radius of a stream that carries `gigatonnes` of carbon a year. */
export function streamOf(gigatonnes: number) {
  return Math.max(TRICKLE, gigatonnes * STREAM_PER_GTC);
}

/**
 * What flows in a pathway's `year`: the CO2 level in ppm, the GtC a year
 * the sinks take up, which grows with how far the air stands above its
 * preindustrial level, and the GtC emitted, which is what the air gained
 * plus what the sinks took.
 */
export function flowOf(pathway: readonly Year[], year: number) {
  const index = Math.max(
    0,
    Math.min(pathway.length - 1, Math.round(year - BUDGET.startYear))
  );
  const each = pathway[index];
  const level = each?.level ?? BUDGET.start;
  const taken =
    (BUDGET.sinks * (level - BUDGET.preindustrial)) /
    (BUDGET.start - BUDGET.preindustrial);
  return { emitted: (each?.net ?? 0) + taken, level, taken };
}
