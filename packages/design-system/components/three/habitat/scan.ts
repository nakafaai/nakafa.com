import { Array as Arr, Schema } from "effect";

/**
 * The viewing fan and illuminated ground band of an Earth-observing scanning
 * instrument in orbit, built as indexed vertex-coloured triangles with no
 * runtime allocations per frame.
 */

const PointSchema = Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]);

/** What defines one scanning swath from an orbital instrument onto a planet. */
const SwathSchema = Schema.Struct({
  /** Half the width of the scanned ground strip along the flight direction. */
  bandHalf: Schema.Finite,
  /** Where the instrument aperture sits in scene units. */
  from: PointSchema,
  /** Half the scan angle across the ground track, in radians. */
  halfSwath: Schema.Finite,
  /** Unit direction the spacecraft flies along, square to zenith. */
  heading: PointSchema,
  /** Radius of the planet sphere in scene units. */
  planetRadius: Schema.Finite,
  /** Number of segments across the ground track. */
  steps: Schema.Finite,
  /** Unit direction from the planet's centre up toward the spacecraft. */
  zenith: PointSchema,
});
export type SwathSpec = typeof SwathSchema.Type;

/** How bright the viewing fan is at the instrument and halfway down; it fades out at the ground. */
const FAN = { middle: 0.07, top: 0.34 } as const;

/** How far above the planet surface the scanned strip hovers, as a share of radius. */
const LIFT = 1.014;

/** How bright the middle of the scanned ground strip is. */
const BAND_GLOW = 0.5;

type Vec3 = readonly [number, number, number];

/** Rotates `vector` around unit `axis` by `angle` radians (Rodrigues' formula). */
function rotateAxis(vector: Vec3, axis: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const [vx, vy, vz] = vector;
  const [ax, ay, az] = axis;
  const dot = vx * ax + vy * ay + vz * az;
  const cx = ay * vz - az * vy;
  const cy = az * vx - ax * vz;
  const cz = ax * vy - ay * vx;
  const scale = dot * (1 - cos);
  return [
    vx * cos + cx * sin + ax * scale,
    vy * cos + cy * sin + ay * scale,
    vz * cos + cz * sin + az * scale,
  ];
}

/** Scales `vector` to `radius`. */
function toLength(vector: Vec3, radius: number): Vec3 {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  const factor = radius / length;
  return [vector[0] * factor, vector[1] * factor, vector[2] * factor];
}

/** Points along the ground track across the swath, lifted just off the cloud deck. */
export function swathTrack(spec: SwathSpec): readonly Vec3[] {
  const height = spec.planetRadius * LIFT;
  return Arr.makeBy(spec.steps + 1, (step) => {
    const share = step / spec.steps;
    const angle = (share - 0.5) * 2 * spec.halfSwath;
    const direction = rotateAxis(spec.zenith, spec.heading, angle);
    return toLength(direction, height);
  });
}

/** Triangle indices joining two rows of `steps + 1` vertices starting at `upper` and `lower`. */
function ladder(upper: number, lower: number, steps: number) {
  return Arr.flatMap(Arr.range(0, steps - 1), (step) => [
    upper + step,
    lower + step,
    lower + step + 1,
    upper + step,
    lower + step + 1,
    upper + step + 1,
  ]);
}

/**
 * The viewing fan from the instrument down to the ground track: bright at the
 * aperture, faint halfway down, and faded to black before it touches the clouds.
 */
export function swathFan(spec: SwathSpec) {
  const track = swathTrack(spec);
  const halfway = Arr.map(
    track,
    ([x, y, z]): Vec3 => [
      (x + spec.from[0]) * 0.5,
      (y + spec.from[1]) * 0.5,
      (z + spec.from[2]) * 0.5,
    ]
  );
  const positions = Float32Array.from([
    ...spec.from,
    ...Arr.flatMap(halfway, (point) => point),
    ...Arr.flatMap(track, (point) => point),
  ]);
  const colors = Float32Array.from([
    FAN.top,
    FAN.top,
    FAN.top,
    ...Arr.flatMap(halfway, () => [FAN.middle, FAN.middle, FAN.middle]),
    ...Arr.flatMap(track, () => [0, 0, 0]),
  ]);
  const indices = Uint16Array.from([
    ...Arr.flatMap(Arr.range(1, spec.steps), (step) => [0, step, step + 1]),
    ...ladder(1, spec.steps + 2, spec.steps),
  ]);
  return { colors, indices, positions };
}

/**
 * The ground band scanned by the instrument: a soft strip of light lying over
 * the planet across the satellite's path, brightest along its centre and fading
 * to zero at both edges and ends.
 */
export function swathBand(spec: SwathSpec) {
  const track = swathTrack(spec);
  const height = spec.planetRadius * LIFT;
  const edge = (side: number) =>
    Arr.flatMap(track, ([x, y, z]) =>
      toLength(
        [
          x + spec.heading[0] * side * spec.bandHalf,
          y + spec.heading[1] * side * spec.bandHalf,
          z + spec.heading[2] * side * spec.bandHalf,
        ],
        height
      )
    );
  const dark = Arr.flatMap(track, () => [0, 0, 0]);
  const positions = Float32Array.from([
    ...edge(1),
    ...Arr.flatMap(track, (point) => point),
    ...edge(-1),
  ]);
  const colors = Float32Array.from([
    ...dark,
    ...Arr.flatMap(track, (_, step) => {
      const glow = BAND_GLOW * Math.min(1, step / 3, (spec.steps - step) / 3);
      return [glow, glow, glow];
    }),
    ...dark,
  ]);
  const indices = Uint16Array.from([
    ...ladder(0, spec.steps + 1, spec.steps),
    ...ladder(spec.steps + 1, 2 * spec.steps + 2, spec.steps),
  ]);
  return { colors, indices, positions };
}
