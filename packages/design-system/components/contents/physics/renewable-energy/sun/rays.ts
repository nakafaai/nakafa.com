import { Array as Arr, Result, Schema } from "effect";

/**
 * The parallel rays of sunlight drawn across the panel, in the vertical
 * plane that holds the sun and the panel's tilt. The sun stands toward −x,
 * so its rays travel toward +x and down. A ray that meets the panel's face
 * ends there; every other ray runs on to the ground. Lengths are in metres.
 */

/** A point in the plane of the rays: across (x) and up (y), in metres. */
const SpotSchema = Schema.Tuple([Schema.Finite, Schema.Finite]);
type Spot = typeof SpotSchema.Type;

/** The panel's face as the rays meet it: its middle, its half length, and its tilt in radians. */
const FaceSchema = Schema.Struct({
  half: Schema.Finite,
  middle: SpotSchema,
  tilt: Schema.Finite,
});
type Face = typeof FaceSchema.Type;

/** How far the rays start from the panel, toward the sun, in metres. */
const FAR = 9;

/** The rays drawn either side of the one through the panel's middle. */
export const RAYS_EACH_SIDE = 11;

/** The unit direction the sun's rays travel in, for a sun `height` degrees above the horizon. */
export function rayTravel(height: number): Spot {
  const angle = (height * Math.PI) / 180;
  return [Math.cos(angle), -Math.sin(angle)];
}

/**
 * Every ray across the panel: where it starts, where it ends, and whether it
 * ends on the panel. Rays are `spacing` apart, square to their travel, and
 * one of them runs through the panel's middle. A ray whose start would lie
 * under the ground is left out.
 *
 * @param height - The sun's height above the horizon, in degrees
 * @param face - The panel's face in the plane of the rays
 * @param spacing - The distance between neighbouring rays, in metres
 */
export function traceRays(height: number, face: Face, spacing: number) {
  const [dx, dy] = rayTravel(height);
  const across: Spot = [-dy, dx];
  const along: Spot = [Math.cos(face.tilt), Math.sin(face.tilt)];
  const meet = dx * along[1] - dy * along[0];
  return Arr.filterMap(Arr.range(-RAYS_EACH_SIDE, RAYS_EACH_SIDE), (index) => {
    const start: Spot = [
      face.middle[0] + across[0] * index * spacing - dx * FAR,
      face.middle[1] + across[1] * index * spacing - dy * FAR,
    ];
    if (start[1] <= 0) {
      return Result.failVoid;
    }
    const gap: Spot = [face.middle[0] - start[0], face.middle[1] - start[1]];
    const reach = (gap[0] * along[1] - gap[1] * along[0]) / meet;
    const where = (dx * gap[1] - dy * gap[0]) / meet;
    const hits = Math.abs(where) <= face.half;
    const length = hits ? reach : start[1] / -dy;
    const end: Spot = [start[0] + dx * length, start[1] + dy * length];
    return Result.succeed({ end, hits, start });
  });
}
