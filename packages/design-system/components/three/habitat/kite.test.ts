import { describe, expect, it } from "@effect/vitest";
import {
  KITE_SIDE,
  kiteCorners,
  kiteGeometry,
} from "@repo/design-system/components/three/habitat/kite";

describe("kiteCorners", () => {
  it("spaces the three corners a face's width apart", () => {
    const [first, second] = kiteCorners();
    expect(Math.hypot(first[0] - second[0], first[1] - second[1])).toBeCloseTo(
      KITE_SIDE,
      9
    );
  });
});

describe("kiteGeometry", () => {
  const geometry = kiteGeometry("#ffffff", "#ff8000");
  const position = geometry.getAttribute("position");
  const color = geometry.getAttribute("color");

  it("hangs three square faces of two triangles each under its top edge", () => {
    expect(position.count).toBe(18);
    geometry.computeBoundingBox();
    expect(geometry.boundingBox?.max.y).toBeCloseTo(0, 9);
    expect(geometry.boundingBox?.min.y).toBeCloseTo(-KITE_SIDE, 6);
  });

  it("colours the upper half of each face white and the lower orange", () => {
    expect(color.getZ(0)).toBeCloseTo(1, 6);
    expect(color.getZ(3)).toBeCloseTo(0, 6);
    expect(color.getZ(6)).toBeCloseTo(1, 6);
  });
});
