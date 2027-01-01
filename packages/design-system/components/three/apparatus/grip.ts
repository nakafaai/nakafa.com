import { Array as Arr, Schema } from "effect";

/**
 * A ten-pin bowling ball drilled for a conventional grip: 8.5 inches across,
 * with a thumb hole and two finger holes. Each hole is turned about its own
 * axis, so its rim is a true circle: the ball's shell leaves a round window
 * around each hole, and a turned cap fills the window with the shell's
 * curve, a rounded lip, and the bore. Lengths are in scene units, where a
 * millimetre is 0.01.
 */

/** The ball's radius, in scene units: 4.25 inches. */
export const BOWLING_RADIUS = 1.0795;

/** How far below the shell a cap's outer ring runs, so the shell hides it wherever both are drawn. */
const SINK = 0.002;

/** How far round from its axis a cap reaches, and how far the shell's window, as multiples of the hole's own angle. */
const REACH = { cap: 1.5, window: 1.15 } as const;

/** The radius of the rounded lip at the top of a bore, in scene units. */
const LIP = 0.018;

/** How many chords draw the shell's curve across a cap, from its outer ring to the lip. */
const CHORDS = 10;

/** One drilled hole: the finger it takes, the unit axis it is bored along, its radius and its depth, in scene units. */
const HoleSchema = Schema.Struct({
  axis: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
  depth: Schema.Finite,
  name: Schema.Literals(["thumb", "middle", "ring"]),
  radius: Schema.Finite,
});
type Hole = typeof HoleSchema.Type;

/**
 * The unit axis of a hole that stands `across` radians to the right of the
 * front of the ball and `up` radians above it.
 */
function axisAt(across: number, up: number) {
  return [
    Math.sin(across) * Math.cos(up),
    Math.sin(up),
    Math.cos(across) * Math.cos(up),
  ] as const;
}

/**
 * The holes of a conventional grip whose middle faces `across` radians to
 * the right of +z and `up` radians above it: the thumb hole under the
 * middle, and the two finger holes over it, side by side.
 *
 * @param across - How far the grip turns to the right of +z, in radians
 * @param up - How far the grip tilts up, in radians
 */
export function gripHoles(across: number, up: number): readonly Hole[] {
  return [
    {
      axis: axisAt(across, up - 0.47),
      depth: 0.6,
      name: "thumb",
      radius: 0.125,
    },
    {
      axis: axisAt(across - 0.2, up + 0.46),
      depth: 0.5,
      name: "middle",
      radius: 0.1,
    },
    {
      axis: axisAt(across + 0.2, up + 0.46),
      depth: 0.5,
      name: "ring",
      radius: 0.1,
    },
  ];
}

/** The angle a hole's rim stands from its axis, seen from the ball's middle. */
function rimAngle(hole: Hole) {
  return Math.asin(hole.radius / BOWLING_RADIUS);
}

/**
 * Whether the shell keeps a face whose middle points along `direction` from
 * the ball's middle: it drops the faces inside the window round any hole.
 *
 * @param direction - The direction of the face's middle from the ball's middle, of any length
 * @param holes - The drilled holes
 */
export function keepsFace(
  direction: readonly [number, number, number],
  holes: readonly Hole[]
) {
  const length = Math.hypot(direction[0], direction[1], direction[2]);
  return Arr.every(holes, (hole) => {
    const cosine =
      (direction[0] * hole.axis[0] +
        direction[1] * hole.axis[1] +
        direction[2] * hole.axis[2]) /
      length;
    return cosine < Math.cos(rimAngle(hole) * REACH.window);
  });
}

/**
 * The outline of a hole's cap, turned about the hole's axis (+y): the
 * shell's curve from beyond its window in to the rounded lip, drawn from
 * the outside in so the turned surface faces out of the ball.
 *
 * @param hole - The hole
 */
export function capOutline(hole: Hole) {
  const shell = BOWLING_RADIUS - SINK;
  const lipAngle = Math.asin((hole.radius + LIP) / BOWLING_RADIUS);
  const outer = rimAngle(hole) * REACH.cap;
  const curve = Arr.makeBy(CHORDS + 1, (step) => {
    const angle = outer - ((outer - lipAngle) * step) / CHORDS;
    return [shell * Math.sin(angle), shell * Math.cos(angle)] as const;
  });
  const top = shell * Math.cos(lipAngle);
  return [
    ...curve,
    [hole.radius + LIP * 0.3, top - LIP * 0.3],
    [hole.radius, top - LIP],
  ] as const;
}

/**
 * The outline of a hole's bore, turned about its axis (+y): its wall from
 * under the lip down to its flat bottom, drawn so the turned surface faces
 * into the hole.
 *
 * @param hole - The hole
 */
export function boreOutline(hole: Hole) {
  const top =
    (BOWLING_RADIUS - SINK) *
      Math.cos(Math.asin((hole.radius + LIP) / BOWLING_RADIUS)) -
    LIP;
  const bottom = BOWLING_RADIUS - hole.depth;
  return [
    [hole.radius, top],
    [hole.radius, bottom],
    [0, bottom],
  ] as const;
}
