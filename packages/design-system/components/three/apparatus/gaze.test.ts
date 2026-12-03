// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  alignAxis,
  SIGHT,
  sightDashes,
  sightPose,
} from "@repo/design-system/components/three/apparatus/gaze";
import { Euler, Vector3 } from "three";

describe("the eye-level sighting stand and optical ray", () => {
  it("looks level at 0 rad, downward when above the meniscus, and upward when below", () => {
    const level = sightPose({
      eyeX: -0.3,
      eyeY: 0.11,
      targetX: 0,
      targetY: 0.11,
    });
    expect(level.pitch).toBeCloseTo(0, 9);
    expect(level.postX).toBeCloseTo(-0.3 - SIGHT.armReach, 9);
    expect(level.pupil[0]).toBeGreaterThan(-0.3);
    expect(level.pupil[1]).toBeCloseTo(0.11, 9);

    const high = sightPose({
      eyeX: -0.3,
      eyeY: 0.17,
      targetX: 0,
      targetY: 0.11,
    });
    expect(high.pitch).toBeLessThan(0);

    const low = sightPose({
      eyeX: -0.3,
      eyeY: 0.05,
      targetX: 0,
      targetY: 0.11,
    });
    expect(low.pitch).toBeGreaterThan(0);
  });

  it("rotates the +y cylinder axis onto any 3D unit direction", () => {
    const directions = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0.6, -0.48, 0.64],
    ] as const;

    for (const [ux, uy, uz] of directions) {
      const length = Math.hypot(ux, uy, uz);
      const target = new Vector3(ux / length, uy / length, uz / length);
      const [rx, ry, rz] = alignAxis([target.x, target.y, target.z]);
      const rotated = new Vector3(0, 1, 0).applyEuler(new Euler(rx, ry, rz));
      expect(rotated.x).toBeCloseTo(target.x, 6);
      expect(rotated.y).toBeCloseTo(target.y, 6);
      expect(rotated.z).toBeCloseTo(target.z, 6);
    }
  });

  it("generates instanced dashes spanning a ray and returns empty for degenerate rays", () => {
    expect(
      sightDashes([0, 0, 0], [0, 0, 0], {
        dash: 0.01,
        gap: 0.005,
        radius: 0.001,
      })
    ).toEqual([]);

    const dashes = sightDashes([-0.3, 0.17, 0], [0, 0.11, 0], {
      dash: 0.012,
      gap: 0.008,
      radius: 0.0012,
    });
    expect(dashes.length).toBeGreaterThan(10);
    expect(dashes[0]?.scale?.[0]).toBe(0.0012);
    expect(dashes[0]?.scale?.[1]).toBeCloseTo(0.012, 9);
  });
});
