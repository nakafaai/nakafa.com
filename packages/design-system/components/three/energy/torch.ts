/**
 * A two-cell AA flashlight at its real size in metres, drawn about its own
 * axis: the tail cap at height 0, the lens at the top, so a part turned on
 * the vertical axis lies along the flashlight once the flashlight is laid
 * down. Its barrel and head are cut away on the side toward the reader to
 * show the two cells in series and the bulb at the focus of the reflector.
 */

/** The rubber tail cap with its switch. */
export const TAIL = [
  [0, 0],
  [0.012, 0],
  [0.0152, 0.003],
  [0.0158, 0.018],
  [0, 0.018],
] as const;

/** The barrel and the head, as one outline from the tail cap to the bezel round the lens. */
export const SHELL = [
  [0.0158, 0.018],
  [0.0158, 0.128],
  [0.0166, 0.134],
  [0.0236, 0.158],
  [0.025, 0.162],
  [0.025, 0.188],
  [0.0238, 0.192],
] as const;

/** The shell's wall. */
export const SHELL_WALL = 0.0012;

/**
 * How the shell is cut away: the angle the drawn part starts at, measured
 * from the side toward the reader, and how far round it goes, so a window a
 * little over a third of the way round stays open.
 */
export const CUTAWAY = [1.05, Math.PI * 2 - 2.1] as const;

/** The polished reflector inside the head, from round the bulb to the lens. */
export const REFLECTOR = [
  [0.0048, 0.148],
  [0.011, 0.162],
  [0.017, 0.175],
  [0.0222, 0.19],
] as const;

/** The lens across the front of the head. */
export const LENS = [
  [0, 0.1885],
  [0.0228, 0.1885],
  [0.0228, 0.1915],
  [0, 0.1915],
] as const;

/** Where the lens's face is along the flashlight's axis. */
export const FRONT = 0.192;

/** One AA cell standing on its negative end: its outline, and how long it is. */
export const CELL = [
  [0, 0],
  [0.0071, 0],
  [0.007_25, 0.0008],
  [0.007_25, 0.0495],
  [0.0026, 0.0498],
  [0.0026, 0.0505],
  [0, 0.0505],
] as const;
export const CELL_LONG = 0.0505;

/** Where the first cell's negative end rests on the tail spring. */
export const CELLS_FROM = 0.021;

/** Where the bulb sits on the axis: at the reflector's focus. */
export const FOCUS = 0.153;

/**
 * The cone the beam spreads in: the lens's radius where it leaves, and how
 * far it spreads for each metre it travels, a half-angle of about nine
 * degrees.
 */
export const SPREAD = { lens: 0.022, slope: 0.16 } as const;

/** How wide the beam is `distance` metres in front of the lens. */
export function beamRadius(distance: number) {
  return SPREAD.lens + Math.max(distance, 0) * SPREAD.slope;
}

/**
 * The beam as an outline turned on its axis, from the lens out to
 * `distance` metres, as radius and height along the axis.
 */
export function beamCone(distance: number) {
  return [
    [SPREAD.lens, FRONT],
    [beamRadius(distance), FRONT + distance],
  ] as const;
}

/**
 * How strong the beam that leaves a flashlight is drawn for `watts` of
 * light, from 0 to 1: in proportion to the power, against the 0.4 W of a
 * bright LED, so a filament's 0.05 W of light is drawn an eighth as strong.
 */
export function brightnessOf(watts: number) {
  return Math.min(Math.max(watts, 0) / 0.4, 1);
}
