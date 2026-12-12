import { describe, expect, it } from "@effect/vitest";
import {
  pullerJoints,
  ROPE_HEIGHT,
} from "@repo/design-system/components/three/person/stance";

describe("pullerJoints", () => {
  const joints = pullerJoints(0.5, 0.3);

  it("closes both hands on the rope", () => {
    for (const [, , hand] of joints.arms) {
      expect(hand[1]).toBe(ROPE_HEIGHT);
      expect(hand[2]).toBe(0);
    }
  });

  it("leans the trunk back and keeps the head over the neck", () => {
    expect(joints.neck[0]).toBeLessThan(joints.hip[0]);
    expect(joints.head[1]).toBeGreaterThan(joints.neck[1]);
  });

  it("plants both feet just over the ground, the front one ahead", () => {
    const [front, back] = joints.legs;
    expect(front[2][1]).toBeLessThan(0.1);
    expect(back[2][1]).toBeLessThan(0.1);
    expect(front[2][0]).toBeGreaterThan(back[2][0]);
  });

  it("stands a puller on the other side of the rope", () => {
    expect(pullerJoints(0.5, -0.3).hip[2]).toBeCloseTo(-0.3, 9);
  });
});
