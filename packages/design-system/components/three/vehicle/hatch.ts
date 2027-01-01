import { Array as Arr, Schema } from "effect";

/**
 * The lines of a small five-door hatchback, 4 metres long: its side
 * outline up to the waist, the outline of its glasshouse, its wheels and
 * the outline its tyres and rims are turned from. Lengths are in metres,
 * along the car (+x toward the nose) and up from the road; the car's
 * middle stands over the origin.
 */

/** The wheels: their radius, how far apart the axles stand, and how wide a tyre is. */
export const WHEEL = { base: 2.55, radius: 0.31, width: 0.2 } as const;

/** How wide the body is at the waist and at the roof, in metres. */
export const TRACK = { body: 1.7, cabin: 1.36 } as const;

/** How far the wheel arches clear the tyres. */
const ARCH = 0.06;

/** How high the sills run above the road. */
const SILL = 0.2;

/** How deep the face of a rim is dished behind its lip. */
export const DISH = 0.05;

/** How many chords draw a wheel arch. */
const ARCH_CHORDS = 14;

/** One point of an outline: along the car and up. */
const PointSchema = Schema.Tuple([Schema.Finite, Schema.Finite]);
type Point = typeof PointSchema.Type;

/**
 * The arch over a wheel whose axle stands at `axle`, toward the nose: up
 * from the sill behind the wheel, round over the tyre, and down to the
 * sill in front of it.
 */
function archOver(axle: number): readonly Point[] {
  const radius = WHEEL.radius + ARCH;
  const round = Arr.makeBy(ARCH_CHORDS + 1, (step): Point => {
    const angle = Math.PI - (step / ARCH_CHORDS) * Math.PI;
    return [
      axle + radius * Math.cos(angle),
      WHEEL.radius + radius * Math.sin(angle) * 0.92,
    ];
  });
  return [[axle - radius, SILL], ...round, [axle + radius, SILL]];
}

/** Where the front and the rear axle stand along the car. */
export const AXLES = [WHEEL.base / 2, -WHEEL.base / 2] as const;

/**
 * The side outline of the body up to the waist, counter-clockwise: along
 * the sill with an arch over each wheel, up the nose, back along the bonnet
 * and the waist, and down the tailgate and the rear bumper.
 */
export function bodyOutline(): readonly Point[] {
  const [front, rear] = AXLES;
  return [
    [-1.96, SILL],
    ...archOver(rear),
    ...archOver(front),
    [1.9, SILL],
    [1.99, 0.28],
    [2.02, 0.52],
    [1.98, 0.72],
    [1.86, 0.8],
    [1.3, 0.88],
    [0.78, 0.95],
    [-1.6, 0.98],
    [-1.92, 0.95],
    [-1.99, 0.82],
    [-2.03, 0.5],
    [-2.0, 0.27],
  ];
}

/**
 * The side outline of the glasshouse over the waist, counter-clockwise:
 * from the foot of the windscreen up to the roof, back along it, and down
 * the rear window to the waist.
 */
export function cabinOutline(): readonly Point[] {
  return [
    [0.78, 0.94],
    [0.18, 1.42],
    [-0.1, 1.47],
    [-1.3, 1.47],
    [-1.62, 1.4],
    [-1.86, 0.96],
  ];
}

/**
 * The outline a tyre is turned from about its axle, from its inner bead
 * on one side round the tread to the other: a rounded section, drawn so
 * the turned surface faces out.
 */
export function tyreOutline(): readonly Point[] {
  const half = WHEEL.width / 2;
  const outer = WHEEL.radius;
  const inner = outer * 0.66;
  return [
    [inner, -half],
    [outer - 0.035, -half],
    [outer - 0.008, -half + 0.022],
    [outer, -half + 0.05],
    [outer, half - 0.05],
    [outer - 0.008, half - 0.022],
    [outer - 0.035, half],
    [inner, half],
  ];
}

/**
 * The outline a rim is turned from about its axle: its barrel inside the
 * tyre, its lip, and the deep dish its spokes stand across, closed on the
 * axle.
 */
export function rimOutline(): readonly Point[] {
  const half = WHEEL.width / 2;
  const radius = WHEEL.radius * 0.66;
  return [
    [0, -half + 0.01],
    [radius, -half + 0.01],
    [radius, half - 0.012],
    [radius * 0.93, half - 0.004],
    [radius * 0.86, half - DISH],
    [0, half - DISH],
  ];
}
