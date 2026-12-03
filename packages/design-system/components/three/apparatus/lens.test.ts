// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  LENS,
  lensOf,
} from "@repo/design-system/components/three/apparatus/lens";

describe("the camera of a close view", () => {
  const lens = lensOf([0.1, 0.6, 0.05], 0.03);
  const distance = lens.camera[2] - 0.05;

  it("stands straight in front of the point it looks at", () => {
    expect(lens.camera[0]).toBe(0.1);
    expect(lens.camera[1]).toBe(0.6);
    expect(distance).toBeGreaterThan(0);
  });

  it("sees exactly the span asked for, top to bottom", () => {
    const seen = 2 * distance * Math.tan(((LENS.fov / 2) * Math.PI) / 180);
    expect(seen).toBeCloseTo(0.03, 9);
  });

  it("keeps the subject between its near and far planes", () => {
    expect(lens.near).toBeLessThan(distance);
    expect(lens.far).toBeGreaterThan(distance);
    expect(lens.rotation).toEqual([0, 0, 0]);
  });

  it("looks straight down from above when framed from the top", () => {
    const top = lensOf([1.26, 0.004, 0.036], 0.18, "top");
    const height = top.camera[1] - 0.004;
    expect(top.camera[0]).toBe(1.26);
    expect(top.camera[2]).toBe(0.036);
    expect(height).toBeGreaterThan(0);
    expect(top.rotation).toEqual([-Math.PI / 2, 0, 0]);
    const seen = 2 * height * Math.tan(((LENS.fov / 2) * Math.PI) / 180);
    expect(seen).toBeCloseTo(0.18, 9);
  });
});
