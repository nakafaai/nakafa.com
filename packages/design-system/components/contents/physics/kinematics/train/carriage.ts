import { Schema } from "effect";

/**
 * A passenger walking along a moving train. Relative to the carriage the
 * passenger walks at a steady pace, forward or backward; relative to the
 * platform the passenger's velocity is the train's velocity plus the
 * walking velocity. The numbers follow a commuter train at 20 m/s (72 km/h)
 * and a walking pace of 1.5 m/s.
 */

/** Which way the passenger walks along the carriage. */
export const WalkWaySchema = Schema.Literals(["forward", "backward"]);
export type WalkWay = typeof WalkWaySchema.Type;

/** Who watches: someone standing on the platform, or someone seated in the train. */
export const ObserverSchema = Schema.Literals(["platform", "train"]);
export type Observer = typeof ObserverSchema.Type;

/** The passenger's velocity seen by each observer, in m/s, positive in the train's direction. */
export function passengerVelocity(
  train: number,
  walk: number,
  way: WalkWay,
  observer: Observer
) {
  const walking = way === "forward" ? walk : -walk;
  return observer === "train" ? walking : train + walking;
}

/** The train's own velocity seen by each observer, in m/s. */
export function trainVelocity(train: number, observer: Observer) {
  return observer === "train" ? 0 : train;
}

/** From one carriage's middle to the next along the train, in metres: 20 m carriages with 1 m between them. */
export const PITCH = 21;

/** How far the passenger walks along the carriage before starting over at its end, in metres. */
const WALK_SPAN = 16;

/** How far the platform observer watches the train run before the scene starts over: three carriages, so every carriage lands where another stood. */
const RUN = 3 * PITCH;

/**
 * Where the middle of the passenger's carriage is at `time` seconds, in
 * metres along the platform: a platform observer watches it run past at
 * `train` m/s, over and over; to a seated observer it stays at 0.
 */
export function carriagePlace(observer: Observer, train: number, time: number) {
  if (observer === "train") {
    return 0;
  }
  return ((time * train) % RUN) - RUN / 2;
}

/**
 * Where the passenger is along the carriage at `time` seconds, in metres
 * from its middle: walking forward from near its back end, or back from
 * near its front end, at `walk` m/s, starting over every 16 m.
 */
export function passengerPlace(way: WalkWay, walk: number, time: number) {
  const walked = (time * walk) % WALK_SPAN;
  return way === "forward" ? walked - WALK_SPAN / 2 : WALK_SPAN / 2 - walked;
}

/**
 * How far the station has slid back at `time` seconds, in metres: to a
 * seated observer the platform runs back at `train` m/s, and as every
 * fitting repeats every `bay` metres the slide starts over after one bay;
 * to a platform observer it stands still.
 */
export function stationSlide(
  observer: Observer,
  train: number,
  bay: number,
  time: number
) {
  return observer === "train" ? -((time * train) % bay) : 0;
}
