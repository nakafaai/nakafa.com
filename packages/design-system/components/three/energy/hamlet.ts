import { Array as Arr } from "effect";

/**
 * A model village on a mini-grid at 1 : 200, in metres of the model, on a
 * base board whose top is y = 0: two rows of houses toward the reader, and
 * behind them a bar chart built on the board with one column for each hour
 * of the day. Every house faces +z, the reader's side.
 */

/** The base board: how far it runs along x and back along z, and how thick it is. */
export const BOARD = { deep: 0.5, long: 0.98, thick: 0.03 } as const;

/** A house: its width along x, its depth along z, its walls' height and its ridge's height. */
export const HOUSE = {
  deep: 0.05,
  ridge: 0.062,
  wall: 0.04,
  wide: 0.064,
} as const;

/** The house's end wall up to its gable, as x and y from the middle of its foot. */
export const GABLE = [
  [-HOUSE.wide / 2, 0],
  [HOUSE.wide / 2, 0],
  [HOUSE.wide / 2, HOUSE.wall],
  [0, HOUSE.ridge],
  [-HOUSE.wide / 2, HOUSE.wall],
] as const;

/** How far the roof reaches past the walls on every side. */
export const EAVE = 0.006;

/** How steeply the roof pitches, in radians. */
export const PITCH = Math.atan2(HOUSE.ridge - HOUSE.wall, HOUSE.wide / 2);

/** How long one slope of the roof runs from the ridge down to its eave. */
export const SLOPE =
  Math.hypot(HOUSE.wide / 2, HOUSE.ridge - HOUSE.wall) + EAVE;

/** The rows of houses: how far forward each stands, and how far it is shifted along x. */
const ROWS = [
  { shift: 0, z: 0.07 },
  { shift: 0.045, z: 0.175 },
] as const;

/** How many houses stand in a row, and how far apart. */
const ROW = { count: 5, pitch: 0.17 } as const;

/** Where every house stands on the board, front row last so it draws over the back. */
export const HOUSES = Arr.flatMap(ROWS, (row) =>
  Arr.makeBy(ROW.count, (index) => {
    const x = (index - (ROW.count - 1) / 2) * ROW.pitch + row.shift;
    return [x, 0, row.z] as const;
  })
);

/** The hourly chart: where its first and last columns stand along x, and how far back it is. */
export const CHART = { back: -0.14, first: -0.414, last: 0.414 } as const;

/** How far apart the hourly columns stand. */
export const HOUR_PITCH = (CHART.last - CHART.first) / 23;

/** Where the column for `hour` stands along x. */
export function hourAt(hour: number) {
  return CHART.first + hour * HOUR_PITCH;
}

/** The daylight at `hour`, from 0 at night to 1 at noon. */
export function daylight(hour: number) {
  return Math.max(Math.sin(((hour - 6) / 12) * Math.PI), 0);
}

/**
 * Whether house `index` has its lights on at `hour`: every house lights up
 * as the day fades, except one in seven that is out for the hour, which
 * changes from hour to hour, and none when the grid has failed.
 */
export function isLit(index: number, hour: number, supplied: boolean) {
  return (
    supplied && daylight(hour) < 0.6 && (index + Math.floor(hour)) % 7 !== 0
  );
}
