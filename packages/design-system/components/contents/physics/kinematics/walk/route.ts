import { Array as Arr, Schema } from "effect";

/**
 * A walk through a town, seen from above: straight legs along the streets,
 * east and north in metres, at a steady walking pace. The path length adds
 * every leg; the displacement joins the start to where the walker stands,
 * whatever way they went. Average speed divides the first by the time,
 * average velocity the second.
 */

/** One straight leg: how far east and how far north it goes, in metres (negative for west or south). */
const LegSchema = Schema.Struct({
  east: Schema.Finite,
  north: Schema.Finite,
});

/** A walk: its legs in order and the walking pace in m/s. */
export const WalkSchema = Schema.Struct({
  legs: Schema.NonEmptyArray(LegSchema),
  pace: Schema.Finite.pipe(Schema.check(Schema.isGreaterThan(0))),
});
export type Walk = typeof WalkSchema.Type;

/** The corners of the walk, from the start, in metres east and north. */
export function walkCorners(walk: Walk) {
  return Arr.scan(walk.legs, { east: 0, north: 0 }, (at, leg) => ({
    east: at.east + leg.east,
    north: at.north + leg.north,
  }));
}

/** The total path length of the walk, in metres. */
export function walkLength(walk: Walk) {
  return Arr.reduce(
    walk.legs,
    0,
    (sum, leg) => sum + Math.hypot(leg.east, leg.north)
  );
}

/** How long the walk takes at its pace, in seconds. */
export function walkDuration(walk: Walk) {
  return walkLength(walk) / walk.pace;
}

/** Where the walker stands after walking `distance` metres along the path. */
export function walkPoint(walk: Walk, distance: number) {
  const start = { east: 0, left: Math.max(distance, 0), north: 0 };
  const end = Arr.reduce(walk.legs, start, (at, leg) => {
    const length = Math.hypot(leg.east, leg.north);
    // The share of this leg already walked: none before it, all of it after.
    const part = length === 0 ? 0 : Math.min(Math.max(at.left / length, 0), 1);
    return {
      east: at.east + leg.east * part,
      left: at.left - length,
      north: at.north + leg.north * part,
    };
  });
  return { east: end.east, north: end.north };
}

/**
 * The readings after `time` seconds: path length walked, the displacement
 * from the start (its size and its bearing, degrees counter-clockwise from
 * east), and the two averages over that time.
 */
export function walkReading(walk: Walk, time: number) {
  const elapsed = Math.min(Math.max(time, 0), walkDuration(walk));
  const walked = elapsed * walk.pace;
  const end = walkPoint(walk, walked);
  const displacement = Math.hypot(end.east, end.north);
  const bearing =
    displacement < 1e-9 ? 0 : (Math.atan2(end.north, end.east) * 180) / Math.PI;
  return {
    averageSpeed: elapsed === 0 ? 0 : walked / elapsed,
    averageVelocity: elapsed === 0 ? 0 : displacement / elapsed,
    bearing,
    displacement,
    elapsed,
    end,
    walked,
  };
}

/** How far apart the places of a walk's trail are laid, in metres, so a trail drawn as far as the walker has gone ends close behind them. */
const TRAIL_STEP = 2;

/**
 * The places of a walk on the ground of a scene, every 2 m along it, from
 * the start to the last corner: east is +x and north is -z, so a map seen
 * with -z up reads with north up.
 */
export function walkTrail(walk: Walk) {
  const corners = walkCorners(walk);
  const last = Arr.lastNonEmpty(corners);
  const legs = Arr.flatMap(
    Arr.zip(corners, Arr.drop(corners, 1)),
    ([from, to]) => {
      const steps = Math.max(
        1,
        Math.ceil(
          Math.hypot(to.east - from.east, to.north - from.north) / TRAIL_STEP
        )
      );
      return Arr.makeBy(steps, (index) => {
        const share = index / steps;
        return [
          from.east + (to.east - from.east) * share,
          -(from.north + (to.north - from.north) * share),
        ] as const;
      });
    }
  );
  return Arr.append(legs, [last.east, -last.north] as const);
}

/**
 * The box of the scene a camera frames for a walk: every corner and
 * `margin` metres round them, on the ground of a scene where east is +x and
 * north is -z.
 */
export function walkFrame(walk: Walk, margin: number) {
  const corners = walkCorners(walk);
  const easts = Arr.map(corners, (corner) => corner.east);
  const souths = Arr.map(corners, (corner) => -corner.north);
  return {
    x: { max: Math.max(...easts) + margin, min: Math.min(...easts) - margin },
    y: { max: 1, min: 0 },
    z: { max: Math.max(...souths) + margin, min: Math.min(...souths) - margin },
  };
}
