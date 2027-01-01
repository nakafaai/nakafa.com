import { Array as Arr, Option } from "effect";

/**
 * A 1.7 L glass jug kettle on its power base, at its real size in metres:
 * the base stands on y = 0, the jug's steel heating plate is its floor, and
 * a glass sleeve with a pouring spout toward +x rises from a moulded collar
 * to a rim a quarter of a metre up. It is as narrow as a real 1.7 L jug, so
 * its 1.7 L reaches most of the way up and a litre half of it. The handle is on -x and the lid hinges
 * open over it, so a thermometer can reach the water from +x.
 */

/** The power base: its outline as radius and height, from its foot to its top. */
export const BASE = [
  [0, 0],
  [0.0678, 0],
  [0.0716, 0.004],
  [0.0716, 0.016],
  [0.0662, 0.022],
  [0, 0.022],
] as const;

/** The moulded collar the glass sleeve stands in, over the heating element. */
export const COLLAR = [
  [0, 0.022],
  [0.0616, 0.022],
  [0.0647, 0.027],
  [0.0647, 0.05],
  [0.0624, 0.056],
  [0, 0.056],
] as const;

/** How high the steel heating plate, the floor of the water, lies. */
export const FLOOR = 0.058;

/** The glass sleeve's outside, from its foot in the collar to its rim. */
export const SLEEVE = [
  [0.0604, 0.05],
  [0.0604, 0.075],
  [0.0589, 0.19],
  [0.0558, 0.246],
  [0.0566, 0.25],
] as const;

/** The glass wall's thickness. */
export const WALL = 0.0028;

/** How high the rim stands, where the lid hinges and the steam leaves. */
export const RIM = 0.25;

/** The handle's line from the rim down to the collar, on the -x side. */
export const HANDLE = [
  [-0.0539, 0.232, 0],
  [-0.077, 0.236, 0],
  [-0.0939, 0.21, 0],
  [-0.0955, 0.12, 0],
  [-0.0878, 0.072, 0],
  [-0.0647, 0.052, 0],
] as const;

/** The lid's outline: a flat disc with a rim that seats in the jug and a knob on top. */
export const LID = [
  [0, -0.006],
  [0.0477, -0.006],
  [0.0508, 0],
  [0.0539, 0.001],
  [0.0539, 0.005],
  [0.0447, 0.009],
  [0.0108, 0.011],
  [0.0092, 0.021],
  [0, 0.023],
] as const;

/** Where the lid's hinge is, on the rim over the handle, and how far it is thrown open, in radians. */
export const HINGE = { at: [-0.0554, RIM + 0.004, 0], open: 1.92 } as const;

/** One cubic metre of water, in kilograms. */
const DENSITY = 1000;

/** How finely the water's height is found, in halvings of the jug's height. */
const SEARCH = 40;

/** The radius of the jug's inside at height `y`, from the sleeve's outline less its wall. */
export function boreAt(y: number) {
  const legs = Arr.zip(Arr.dropRight(SLEEVE, 1), Arr.drop(SLEEVE, 1));
  const [low, high] = Option.getOrElse(
    Arr.findFirst(legs, ([, top]) => y <= top[1]),
    () => [SLEEVE[3], SLEEVE[4]] as const
  );
  const share = Math.min(Math.max((y - low[1]) / (high[1] - low[1]), 0), 1);
  return low[0] + (high[0] - low[0]) * share - WALL;
}

/** The water the jug holds between its floor and height `y`, in cubic metres, summed in thin discs. */
function volumeTo(y: number) {
  const slices = 60;
  const step = (y - FLOOR) / slices;
  return Arr.reduce(Arr.range(0, slices - 1), 0, (sum, slice) => {
    const radius = boreAt(FLOOR + (slice + 0.5) * step);
    return sum + Math.PI * radius * radius * step;
  });
}

/**
 * The height of the water's surface for `mass` kilograms of water, found by
 * halving the jug's height until the water it holds below matches.
 */
export function levelOf(mass: number) {
  const wanted = mass / DENSITY;
  const whole: readonly [number, number] = [FLOOR, RIM];
  const [low, high] = Arr.reduce(
    Arr.range(1, SEARCH),
    whole,
    ([bottom, top]): readonly [number, number] => {
      const middle = (bottom + top) / 2;
      return volumeTo(middle) < wanted
        ? ([middle, top] as const)
        : ([bottom, middle] as const);
    }
  );
  return (low + high) / 2;
}

/** The water's body as radius and height, from the plate to its surface, for `mass` kilograms. */
export function waterOf(mass: number) {
  const level = levelOf(mass);
  const inner = boreAt(level) - 0.0004;
  return [
    [0, FLOOR],
    [boreAt(FLOOR) - 0.0004, FLOOR],
    [inner, level],
    [0, level],
  ] as const;
}

/**
 * How lively the water is at `share` of the way from its start to its boil:
 * none while it is cold, a few bubbles that grow on the plate as it warms,
 * and a rolling boil at the end, rising as the square of the share.
 */
export function boilOf(share: number) {
  const clamped = Math.min(Math.max(share, 0), 1);
  return clamped * clamped;
}
