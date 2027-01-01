import { describe, expect, it } from "@effect/vitest";
import { jointAt } from "@repo/design-system/components/three/vehicle/joint";

describe("jointAt", () => {
  it("bends a knee forward and keeps both bones their length", () => {
    const knee = jointAt([0, 1, 0], [0, 0.2, 0], 0.5, 0.5, [1, 0, 0]);
    expect(knee[0]).toBeCloseTo(0.3);
    expect(knee[1]).toBeCloseTo(0.6);
    expect(knee[2]).toBeCloseTo(0);
    expect(Math.hypot(knee[0], knee[1] - 1, knee[2])).toBeCloseTo(0.5);
    expect(Math.hypot(knee[0], knee[1] - 0.2, knee[2])).toBeCloseTo(0.5);
  });

  it("straightens a limb that cannot reach", () => {
    expect(jointAt([0, 2, 0], [0, 0, 0], 0.5, 0.5, [1, 0, 0])).toEqual([
      0, 1.5, 0,
    ]);
  });

  it("keeps the joint on the line when the bend has no side to go to", () => {
    const joint = jointAt([0, 0, 0], [0, 0, 0.6], 0.5, 0.5, [0, 0, 1]);
    expect(joint[0]).toBeCloseTo(0);
    expect(joint[1]).toBeCloseTo(0);
    expect(joint[2]).toBeCloseTo(0.3);
  });
});
