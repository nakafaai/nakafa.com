import type { Placement } from "@repo/design-system/components/three/repeat";
import { Array as Arr } from "effect";

/**
 * Geometry and kinematics of a laboratory eye-level sighting stand and its
 * dashed optical sightline, in metres. The stand rests on y = 0 while its
 * sliding carriage moves vertically and tilts the observer eye to gaze
 * directly at the target point (such as the bottom of a meniscus).
 */
export const SIGHT = {
  /** Cast-iron base disc dimensions resting on y = 0. */
  baseHeight: 0.01,
  baseRadius: 0.026,
  /** Radius of the anatomical eye globe mounted on the sliding carriage. */
  eyeRadius: 0.014,
  /** Horizontal offset from the vertical steel post centre to the eye centre (+x toward subject). */
  armReach: 0.024,
  /** Vertical steel post radius. */
  postRadius: 0.0038,
} as const;

/** A 3D point in metres. */
type Point = readonly [number, number, number];

/**
 * Computes the eye centre, pupil origin for the sightline, and pitch angle
 * (around z, in radians) for an observer eye standing at `eyeX` and `eyeY`
 * looking rightwards (+x) toward a target at `(targetX, targetY)`.
 */
export function sightPose({
  eyeX,
  eyeY,
  targetX,
  targetY,
}: {
  readonly eyeX: number;
  readonly eyeY: number;
  readonly targetX: number;
  readonly targetY: number;
}) {
  const dx = Math.max(1e-4, Math.abs(targetX - eyeX));
  const dy = targetY - eyeY;
  const pitch = Math.atan2(dy, dx);
  const pupilReach = SIGHT.eyeRadius * 0.92;
  return {
    pitch,
    postX: eyeX - SIGHT.armReach,
    pupil: [
      eyeX + Math.cos(pitch) * pupilReach,
      eyeY + Math.sin(pitch) * pupilReach,
      0,
    ] as const,
  };
}

/**
 * Euler `[0, ry, rz]` rotation aligning a cylinder's +y axis with unit vector
 * `[ux, uy, uz]` under Three.js default XYZ rotation order.
 */
export function alignAxis([ux, uy, uz]: Point): Point {
  const clampedY = Math.min(1, Math.max(-1, uy));
  const rz = -Math.acos(clampedY);
  const horizontal = Math.hypot(ux, uz);
  const ry = horizontal < 1e-9 ? 0 : Math.atan2(-uz, ux);
  return [0, ry, rz];
}

/**
 * Instanced `<Repeat>` placements for a 3D dashed optical sightline running
 * from `from` to `to`, rendered as slim cylinders in a single draw call so
 * it stays crisp in both main cameras and `<Inset>` render textures.
 */
export function sightDashes(
  from: Point,
  to: Point,
  options: {
    readonly dash: number;
    readonly gap: number;
    readonly radius: number;
  }
): readonly Placement[] {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const total = Math.hypot(dx, dy, dz);
  if (total < 1e-6) {
    return [];
  }
  const unit: Point = [dx / total, dy / total, dz / total];
  const rotation = alignAxis(unit);
  const stride = Math.max(1e-5, options.dash + options.gap);
  const count = Math.max(1, Math.ceil(total / stride));

  return Arr.makeBy(count, (index) => {
    const start = index * stride;
    const end = Math.min(total, start + options.dash);
    const length = end - start;
    const mid = (start + end) / 2;
    return {
      position: [
        from[0] + unit[0] * mid,
        from[1] + unit[1] * mid,
        from[2] + unit[2] * mid,
      ] as const,
      rotation,
      scale: [options.radius, length, options.radius] as const,
    };
  });
}
