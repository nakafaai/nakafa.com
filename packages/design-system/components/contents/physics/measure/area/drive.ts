import { Array as Arr, Schema } from "effect";

/**
 * A drive along a straight road told by its velocity-time graph: stretches
 * of steady speeding up, steady speed and slowing down, each changing the
 * velocity evenly from where the last one ended. The area under the graph
 * up to a moment is how far the car is from where it started, counted
 * backward below the time axis.
 */

/** One stretch of the drive: it lasts `duration` seconds and ends at `end` m s⁻¹. */
export const StretchSchema = Schema.Struct({
  duration: Schema.Finite,
  end: Schema.Finite,
});

/** A drive: the velocity it starts at, in m s⁻¹, and its stretches in order. */
export const DriveSchema = Schema.Struct({
  start: Schema.Finite,
  stretches: Schema.Array(StretchSchema),
});
type Drive = typeof DriveSchema.Type;

/** How long the whole drive lasts, in seconds. */
export function driveDuration(drive: Drive) {
  return Arr.reduce(
    drive.stretches,
    0,
    (sum, stretch) => sum + stretch.duration
  );
}

/** Where the car is, in metres from the start, and its velocity, in m s⁻¹. */
const MomentSchema = Schema.Struct({
  travelled: Schema.Finite,
  velocity: Schema.Finite,
});
type Moment = typeof MomentSchema.Type;

/**
 * Where the car is and how fast it goes `time` seconds into the drive:
 * `travelled` is its displacement from the start in metres, the signed area
 * under the graph so far, and `velocity` its velocity in m s⁻¹. Past the
 * end it keeps the last velocity and place the drive reached, as the graph
 * stops there. It writes into `into` when given one, so a scene that asks
 * on every frame builds nothing.
 */
export function driveAt(
  drive: Drive,
  time: number,
  into: { -readonly [Key in keyof Moment]: Moment[Key] } = {
    travelled: 0,
    velocity: 0,
  }
) {
  let left = Math.max(time, 0);
  let from = drive.start;
  let travelled = 0;
  for (const stretch of drive.stretches) {
    const part = Math.min(left, stretch.duration);
    const velocity = from + ((stretch.end - from) * part) / stretch.duration;
    travelled += ((from + velocity) / 2) * part;
    if (left <= stretch.duration) {
      into.travelled = travelled;
      into.velocity = velocity;
      return into;
    }
    left -= stretch.duration;
    from = stretch.end;
  }
  into.travelled = travelled;
  into.velocity = from;
  return into;
}

/** Whether the car is slowing down `time` seconds into the drive: its speed falls, so its brakes are on. */
export function brakingAt(drive: Drive, time: number) {
  let left = time;
  let from = drive.start;
  for (const stretch of drive.stretches) {
    if (left < stretch.duration) {
      const velocity = from + ((stretch.end - from) * left) / stretch.duration;
      return velocity * (stretch.end - from) < 0;
    }
    left -= stretch.duration;
    from = stretch.end;
  }
  return false;
}

/**
 * The corners of the graph up to `time`, as rows a chart joins: a row at
 * the start, one at every stretch's end the drive has reached, one where a
 * stretch crosses the time axis, and one at `time` itself. `forward` holds
 * the velocity where it is at or above the axis and `backward` where it is
 * at or below it, each empty on the other side, so each fills its own
 * region between the line and the axis and draws no line along the axis.
 */
export function graphRows(drive: Drive, time: number) {
  const row = (at: number, velocity: number) => ({
    backward: velocity <= 0 ? velocity : null,
    forward: velocity >= 0 ? velocity : null,
    time: at,
  });
  const corners = Arr.flatMap(drive.stretches, (stretch, index) => {
    const at = driveDuration({
      start: drive.start,
      stretches: Arr.take(drive.stretches, index),
    });
    const from = driveAt(drive, at).velocity;
    const crossing =
      from * stretch.end < 0
        ? [at + (stretch.duration * from) / (from - stretch.end)]
        : [];
    return Arr.map(Arr.append(crossing, at + stretch.duration), (moment) => ({
      at: moment,
      velocity: moment === at + stretch.duration ? stretch.end : 0,
    }));
  });
  const now = Math.min(time, driveDuration(drive));
  const reached = Arr.filter(corners, (corner) => corner.at < now);
  return Arr.map(
    [
      { at: 0, velocity: drive.start },
      ...reached,
      { at: now, velocity: driveAt(drive, now).velocity },
    ],
    (corner) => row(corner.at, corner.velocity)
  );
}

/**
 * The balance point of the region between the time axis and a straight
 * velocity line from `from` to `to`, over a part of the drive from `at` to
 * `ends` that stays on one side of the axis: where a label of its area sits
 * clear of the line round it.
 */
function centroid(at: number, ends: number, from: number, to: number) {
  const sum = from + to;
  if (sum === 0) {
    return { time: (at + ends) / 2, velocity: 0 };
  }
  return {
    time: at + ((ends - at) * (from + 2 * to)) / (3 * sum),
    velocity: (from * from + from * to + to * to) / (3 * sum),
  };
}

/**
 * Where the label of each stretch's area stands on the graph: at the
 * balance point of its region, with the signed area it names in metres, the
 * moment the stretch ends, when its area is whole, and `height`, the
 * velocity of the line above or below the label, where its region ends. A
 * stretch whose line crosses the axis is labelled in the part on the side
 * its area counts.
 */
export function areaLabels(drive: Drive, areas: readonly number[]) {
  return Arr.map(drive.stretches, (stretch, index) => {
    const at = driveDuration({
      start: drive.start,
      stretches: Arr.take(drive.stretches, index),
    });
    const ends = at + stretch.duration;
    const area = areas[index] ?? 0;
    const from = driveAt(drive, at).velocity;
    const crossing =
      from * stretch.end < 0
        ? at + (stretch.duration * from) / (from - stretch.end)
        : ends;
    const before = from * area > 0 || crossing === ends;
    const place = before
      ? centroid(at, crossing, from, crossing === ends ? stretch.end : 0)
      : centroid(crossing, ends, 0, stretch.end);
    return {
      area,
      ends,
      height: driveAt(drive, place.time).velocity,
      time: place.time,
      velocity: place.velocity,
    };
  });
}

/** How high a crowded label stands in its region, as a share of the region's height there. */
const ROW = { high: 0.7, low: 0.3 };

/**
 * Lifts and lowers the labels that stand too close in time to read side by
 * side. Each pair of neighbouring labels less than `gap` seconds apart is
 * crowded; a run of crowded labels stands high and low in its regions in
 * turn, the first high, so the texts stack instead of running into each
 * other. A label with room keeps the balance point of its region.
 */
export function staggerLabels(
  labels: ReturnType<typeof areaLabels>,
  gap: number
) {
  const tight = Arr.map(
    Arr.zip(labels, Arr.drop(labels, 1)),
    ([left, right]) => right.time - left.time < gap
  );
  const joined = Arr.prepend(tight, false);
  const crowded = Arr.zipWith(
    joined,
    Arr.append(tight, false),
    (before, after) => before || after
  );
  const [, placed] = Arr.mapAccum(
    Arr.zip(labels, Arr.zip(joined, crowded)),
    false,
    (wasHigh, [label, [follows, crowds]]) => {
      if (!crowds) {
        return [false, label] as const;
      }
      const high = !(follows && wasHigh);
      const share = high ? ROW.high : ROW.low;
      return [high, { ...label, velocity: label.height * share }] as const;
    }
  );
  return placed;
}

/**
 * The span of road the drive covers, in metres: its least and its greatest
 * displacement, which the posts along the road must reach. The ends of the
 * stretches and the turning points, where the velocity crosses zero, are
 * the only places the car can turn round.
 */
export function roadSpan(drive: Drive) {
  const places = Arr.map(
    graphRows(drive, driveDuration(drive)),
    (row) => driveAt(drive, row.time).travelled
  );
  return {
    farthest: Math.max(0, ...places),
    nearest: Math.min(0, ...places),
  };
}

/**
 * The distance posts along the road, in metres from the start: one every
 * `step` metres from the last post at or before the nearest place the car
 * reaches to the first at or beyond the farthest, so the car always has a
 * post in sight behind and ahead of it.
 */
export function postsAlong(nearest: number, farthest: number, step: number) {
  const first = Math.floor(nearest / step) - 1;
  const last = Math.ceil(farthest / step) + 1;
  return Arr.map(Arr.range(first, last), (index) => index * step);
}
