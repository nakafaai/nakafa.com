import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { Array as Arr, Schema } from "effect";

/**
 * How the houses of a town stand on their blocks, in metres: streets every
 * `block` on x and z, and on each side of every block a row of houses
 * facing the street, each on its own lot, set back from the pavement, with
 * gardens and yards between them and in the middle of the block. Every
 * size and turn comes from the integer hash of the lot, so a town is the
 * same on every device.
 */

/** How long a lot runs along its street, and how far a house is set back from the street's edge. */
const LOT = 15;
const SETBACK = 3;

/**
 * One house: where its middle stands on the ground, the turn of its ridge
 * about the vertical, how long, deep and tall to its eaves it is, and where
 * its walls and its roof fall among the town's shades, from 0 to 1.
 */
const HouseSchema = Schema.Struct({
  deep: Schema.Finite,
  long: Schema.Finite,
  roof: Schema.Finite,
  tall: Schema.Finite,
  turn: Schema.Finite,
  wall: Schema.Finite,
  x: Schema.Finite,
  z: Schema.Finite,
});
type House = typeof HouseSchema.Type;

/** The houses of one row: along one side of one block, facing its street. */
function row(
  from: readonly [number, number],
  along: readonly [number, number],
  inward: readonly [number, number],
  length: number,
  seed: number
): House[] {
  const lots = Math.floor(length / LOT);
  return Arr.makeBy(lots, (index) => {
    const pick = (salt: number) => chanceAt(seed, index, salt);
    const long = 8 + 4 * pick(1);
    const deep = 9 + 5 * pick(2);
    const at = (index + 0.5) * (length / lots);
    const back = SETBACK + deep / 2 + 1.5 * pick(3);
    return {
      deep,
      long,
      roof: pick(4),
      tall: pick(5) < 0.3 ? 6.4 : 3.6,
      turn: Math.atan2(-along[1], along[0]),
      wall: pick(6),
      x: from[0] + along[0] * at + inward[0] * back,
      z: from[1] + along[1] * at + inward[1] * back,
    };
  });
}

/** A stretch of ground on x and on z, in metres. */
const GroundSchema = Schema.Struct({
  x: Schema.Tuple([Schema.Finite, Schema.Finite]),
  z: Schema.Tuple([Schema.Finite, Schema.Finite]),
});
type Ground = typeof GroundSchema.Type;

/** Whether a place lies on a stretch of ground. */
function covers(ground: Ground, x: number, z: number) {
  return (
    x >= ground.x[0] && x <= ground.x[1] && z >= ground.z[0] && z <= ground.z[1]
  );
}

/**
 * Every house of the town over an area, on the blocks between streets
 * `street` wide every `block` metres on both axes, the first streets
 * running through the origin, but for the lots kept `clear` for buildings
 * a scene places itself.
 *
 * @param area - The range the town covers on x and on z, in metres
 * @param block - From one street to the next
 * @param street - How wide a street is, kerb to kerb with its pavements
 * @param clear - Stretches of ground where no house of the town may stand
 */
export function townHouses(
  area: Ground,
  block: number,
  street: number,
  clear: readonly Ground[] = []
): House[] {
  const inside = block - street;
  const columns = Arr.range(
    Math.floor(area.x[0] / block),
    Math.ceil(area.x[1] / block) - 1
  );
  const rows = Arr.range(
    Math.floor(area.z[0] / block),
    Math.ceil(area.z[1] / block) - 1
  );
  const houses = Arr.flatMap(columns, (column) =>
    Arr.flatMap(rows, (line) => {
      const west = column * block + street / 2;
      const south = line * block + street / 2;
      const east = west + inside;
      const north = south + inside;
      const seed = column * 7919 + line * 104_729;
      const deep = SETBACK + 14;
      return [
        ...row([west, south], [1, 0], [0, 1], inside, seed),
        ...row([west, north], [1, 0], [0, -1], inside, seed + 1),
        ...row(
          [west, south + deep],
          [0, 1],
          [1, 0],
          inside - 2 * deep,
          seed + 2
        ),
        ...row(
          [east, south + deep],
          [0, 1],
          [-1, 0],
          inside - 2 * deep,
          seed + 3
        ),
      ];
    })
  );
  return Arr.filter(
    houses,
    (house) => !Arr.some(clear, (ground) => covers(ground, house.x, house.z))
  );
}
