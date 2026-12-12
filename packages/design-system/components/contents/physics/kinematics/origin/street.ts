import { Array as Arr, Schema } from "effect";

/**
 * A street running east, with a store at its zero, Rani's house 20 m east of
 * it and a flagpole at 50 m. A cyclist rides from 20 m to 50 m and back to
 * 35 m. Measured from any landmark, the cyclist's position changes by the
 * landmark's own coordinate, while the change of position does not.
 */

/** The landmarks a learner can take as the origin. */
export const LandmarkSchema = Schema.Literals(["store", "house", "pole"]);
export type Landmark = typeof LandmarkSchema.Type;

/** Where each landmark stands, in metres east of the store. */
export const LANDMARKS = {
  house: 20,
  pole: 50,
  store: 0,
} as const satisfies Record<Landmark, number>;

/** The ride: start, the far point, and the end, in metres east of the store; each leg lasts 6 s. */
const RIDE = { end: 35, far: 50, leg: 6, start: 20 } as const;

/** How long the ride lasts, in seconds. */
export const RIDE_DURATION = 2 * RIDE.leg;

/** Eases one leg so the cyclist sets off and slows down smoothly. */
function ease(fraction: number) {
  return (1 - Math.cos(Math.PI * Math.min(Math.max(fraction, 0), 1))) / 2;
}

/** The cyclist's coordinate east of the store at `time` seconds. */
export function ridePosition(time: number) {
  if (time <= RIDE.leg) {
    return RIDE.start + (RIDE.far - RIDE.start) * ease(time / RIDE.leg);
  }
  return RIDE.far + (RIDE.end - RIDE.far) * ease((time - RIDE.leg) / RIDE.leg);
}

/** A coordinate measured from a landmark: the object stays, only the zero moves. */
export function measuredFrom(landmark: Landmark, coordinate: number) {
  return coordinate - LANDMARKS[landmark];
}

/** The start, the end, and the change of position, measured from a landmark. */
export function rideSummary(landmark: Landmark) {
  const start = measuredFrom(landmark, ridePosition(0));
  const end = measuredFrom(landmark, ridePosition(RIDE_DURATION));
  return { change: end - start, end, start };
}

/** How long the cyclist takes to turn round at the far point, in seconds either side of it. */
const TURN = 0.9;

/** How far the cyclist has ridden by `time` seconds, out and back, in metres: what turns the wheels. */
export function rideTravelled(time: number) {
  const position = ridePosition(time);
  if (time <= RIDE.leg) {
    return position - RIDE.start;
  }
  return RIDE.far - RIDE.start + (RIDE.far - position);
}

/**
 * How far through turning round the cyclist is at `time` seconds, from 0
 * riding east to 1 riding back west: the turn happens while the bicycle
 * slows to its stop at the far point and sets off again.
 */
export function rideTurn(time: number) {
  const share = Math.min(Math.max((time - RIDE.leg + TURN) / (2 * TURN), 0), 1);
  return share * share * (3 - 2 * share);
}

/** The position-time graph of the ride measured from a landmark: a point every 0.2 s. */
export function rideGraph(landmark: Landmark) {
  return Arr.makeBy(RIDE_DURATION * 5 + 1, (index) => ({
    x: index / 5,
    y: measuredFrom(landmark, ridePosition(index / 5)),
  }));
}
