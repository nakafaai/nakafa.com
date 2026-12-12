import { Array as Arr, Option } from "effect";

/**
 * A cutaway teaching model of a hydropower dam at 1 : 400, in metres of the
 * model: a concrete gravity dam across a riverbed, the reservoir it holds
 * behind acrylic panes, a steel penstock from an intake low on its upstream
 * face down its downstream face to the turbine in a powerhouse at its toe,
 * and the tailrace that leaves the powerhouse. The model stands on a base
 * board whose top is y = 0, the dam's upstream face at x = 0 and the river
 * flowing toward +x. The section is cut on the side toward +z.
 */

/** How many metres of the real dam one metre of the model stands for. */
export const SCALE = 400;

/** The base board: its length along the river, its depth across it and its thickness. */
export const BOARD = { deep: 0.34, long: 0.86, thick: 0.03 } as const;

/** Where the base board's ends are along the river. */
export const UPSTREAM = -0.44;
export const DOWNSTREAM = UPSTREAM + BOARD.long;

/** The rock the riverbed is cut in: how thick it stands on the board. */
export const BED = 0.03;

/** The dam's section as x and y, from its heel up its upstream face, over its crest and down to its toe. */
export const DAM = [
  [0, BED],
  [0, BED + 108 / SCALE],
  [0.022, BED + 108 / SCALE],
  [0.022, BED + 92 / SCALE],
  [0.022 + (92 / SCALE) * 0.78, BED],
] as const;

/** Where the dam's crest stands. */
export const CREST = BED + 108 / SCALE;

/** The powerhouse at the dam's toe: its middle along the river, its size, and how high its turbine's axis is. */
export const HOUSE = {
  at: 0.29,
  size: [0.11, 0.085, 0.12],
  turbine: BED + 0.026,
} as const;

/** How high the reservoir's surface stands for a head of `head` metres over the turbine. */
export function surfaceAt(head: number) {
  return HOUSE.turbine + head / SCALE;
}

/** The intake on the dam's upstream face, where the penstock draws water: low, under the lowest water. */
export const INTAKE = [0, BED + 0.022, 0.04] as const;

/** The penstock's line: through the dam from the intake, out on its downstream face, down to the turbine. */
export const PENSTOCK = {
  bend: 0.02,
  kind: "route",
  points: [
    INTAKE,
    [0.03, BED + 0.022, 0.04],
    [0.05, BED + 0.07, 0.04],
    [0.2, BED + 0.035, 0.04],
    [HOUSE.at - 0.022, HOUSE.turbine, 0.04],
  ],
} as const;

/** The penstock's outside radius: a 4 m steel pipe at 1 : 400. */
export const PIPE = 0.006;

/** The penstock's straight legs from corner to corner, and how long each is. */
const LEGS = Arr.map(
  Arr.zip(Arr.dropRight(PENSTOCK.points, 1), Arr.drop(PENSTOCK.points, 1)),
  ([from, to]) => ({
    from,
    long: Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]),
    to,
  })
);

/** How far along the penstock each leg starts, and its whole length at the end. */
const STARTS = Arr.scan(LEGS, 0, (sum, leg) => sum + leg.long);

/**
 * Where a water parcel is in the penstock at `share` of its way from the
 * intake to the turbine, by straight steps between its corners, so a
 * lesson can move parcels down it at the water's speed.
 */
export function parcelAt(share: number): readonly [number, number, number] {
  const wanted = Math.min(Math.max(share, 0), 1) * Arr.lastNonEmpty(STARTS);
  const index = Option.getOrElse(
    Arr.findLastIndex(Arr.dropRight(STARTS, 1), (start) => start <= wanted),
    () => 0
  );
  const leg = LEGS[index];
  const along = Math.min((wanted - STARTS[index]) / leg.long, 1);
  return [
    leg.from[0] + (leg.to[0] - leg.from[0]) * along,
    leg.from[1] + (leg.to[1] - leg.from[1]) * along,
    leg.from[2] + (leg.to[2] - leg.from[2]) * along,
  ];
}
