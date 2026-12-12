import { Schema } from "effect";

/**
 * An aircraft in a crosswind, seen from above. It flies through the air at
 * its airspeed along its heading, and the air itself moves with the wind,
 * so its velocity over the ground is the sum of the two vectors. Directions
 * are bearings: degrees clockwise from north. The ground speed follows from
 * the cosine rule on the angle between the two vectors, and the drift
 * between heading and track from the sine rule.
 */

/** The flight: airspeed and wind speed in km/h, and the bearing the wind blows toward in degrees. */
export const CrosswindSchema = Schema.Struct({
  airspeed: Schema.Finite.pipe(Schema.check(Schema.isGreaterThan(0))),
  toward: Schema.Finite,
  wind: Schema.Finite.pipe(Schema.check(Schema.isGreaterThanOrEqualTo(0))),
});
type Crosswind = typeof CrosswindSchema.Type;

/** A bearing in degrees as a vector east and north of the given size. */
export function bearingVector(size: number, bearing: number) {
  const turn = (bearing * Math.PI) / 180;
  return { east: size * Math.sin(turn), north: size * Math.cos(turn) };
}

/** An angle in degrees brought into (-180, 180]. */
export function signedAngle(angle: number) {
  const wrapped = ((angle % 360) + 360) % 360;
  return wrapped > 180 ? wrapped - 360 : wrapped;
}

/**
 * The velocity over the ground for a heading: its components east and
 * north, its speed, its track as a bearing, the drift from heading to track
 * (positive to the right), and the angle between the air and wind vectors.
 */
export function groundVelocity(flight: Crosswind, heading: number) {
  const air = bearingVector(flight.airspeed, heading);
  const wind = bearingVector(flight.wind, flight.toward);
  const east = air.east + wind.east;
  const north = air.north + wind.north;
  const track = ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;
  return {
    between: Math.abs(signedAngle(flight.toward - heading)),
    drift: signedAngle(track - heading),
    east,
    north,
    speed: Math.hypot(east, north),
    track,
  };
}

/** A point of the map, in the units of the vectors drawn on it, east and north. */
const MapPointSchema = Schema.Struct({
  east: Schema.Finite,
  north: Schema.Finite,
});
type MapPoint = typeof MapPointSchema.Type;

/**
 * Where the label of one side of a vector triangle stands: off the side's
 * middle by `gap`, on the side away from the triangle's third corner, so
 * the label sits outside the triangle and touches none of its arrows. When
 * the triangle is flat the label takes the side's left.
 *
 * @param from - Where the side starts
 * @param to - Where it ends
 * @param opposite - The triangle's corner across from it
 * @param gap - How far the label stands from the side
 */
export function sideLabel(
  from: MapPoint,
  to: MapPoint,
  opposite: MapPoint,
  gap: number
): MapPoint {
  const east = to.east - from.east;
  const north = to.north - from.north;
  const size = Math.hypot(east, north);
  const middle = {
    east: (from.east + to.east) / 2,
    north: (from.north + to.north) / 2,
  };
  if (size === 0) {
    return middle;
  }
  const leftEast = -north / size;
  const leftNorth = east / size;
  const toward =
    (opposite.east - middle.east) * leftEast +
    (opposite.north - middle.north) * leftNorth;
  const side = toward > 1e-9 ? -1 : 1;
  return {
    east: middle.east + side * gap * leftEast,
    north: middle.north + side * gap * leftNorth,
  };
}
