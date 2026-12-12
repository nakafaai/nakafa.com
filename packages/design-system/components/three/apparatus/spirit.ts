/**
 * A spirit-in-glass laboratory thermometer at its real size in metres: a
 * 300 mm rod of glass with a bulb at its foot, red spirit in its bore, and a
 * scale from -10 °C to 110 °C fired on its face. Its bulb's tip is on the
 * origin and its stem rises along +y.
 */

/** The glass rod's outline as radius and height, from the bulb's tip to the top of the stem. */
export const ROD = [
  [0, 0],
  [0.0028, 0.0016],
  [0.0043, 0.006],
  [0.0043, 0.014],
  [0.0034, 0.019],
  [0.0034, 0.296],
  [0.0026, 0.3],
  [0, 0.3],
] as const;

/** The spirit in the bulb, below the bore, as radius and height. */
export const BULB = [
  [0, 0.002],
  [0.0026, 0.0045],
  [0.0033, 0.008],
  [0.0033, 0.013],
  [0.0009, 0.018],
  [0, 0.018],
] as const;

/** The radius of the stem, which the scale is fired round. */
export const STEM = 0.0034;

/** The bore the spirit rises in: its radius, and where it leaves the bulb. */
export const BORE = { foot: 0.017, radius: 0.0009 } as const;

/** The scale: the values it runs between, its numbered and its short ticks, in degrees Celsius. */
export const SCALE = { from: -10, major: 10, minor: 2, to: 110 } as const;

/** How far the spirit rises for each degree, in metres, and how high its -10 °C mark stands. */
export const RISE = 0.002;
const LOWEST = 0.034;

/** How high on the stem the mark of `celsius` stands. */
export function markAt(celsius: number) {
  return LOWEST + (celsius - SCALE.from) * RISE;
}

/** How high the spirit stands at `celsius`, held within the scale's two ends. */
export function spiritAt(celsius: number) {
  return markAt(Math.min(Math.max(celsius, SCALE.from), SCALE.to));
}
