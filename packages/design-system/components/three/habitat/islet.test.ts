import { describe, expect, it } from "@effect/vitest";
import {
  coastReach,
  isletGeometry,
  isletHeight,
  isletTone,
} from "@repo/design-system/components/three/habitat/islet";

const SHAPE = { height: 5, radius: 10, seed: 7 };

describe("coastReach", () => {
  it("wanders in and out round the island", () => {
    const reaches = Array.from({ length: 24 }, (_, step) => {
      const turn = (step / 24) * 2 * Math.PI;
      return coastReach(SHAPE, Math.cos(turn), Math.sin(turn));
    });
    expect(Math.max(...reaches) - Math.min(...reaches)).toBeGreaterThan(1);
    expect(Math.min(...reaches)).toBeGreaterThan(5);
  });
});

describe("isletHeight", () => {
  it("stands over the water in the middle and under it past the shelf", () => {
    expect(isletHeight(SHAPE, 0, 0)).toBeGreaterThan(2);
    expect(isletHeight(SHAPE, 40, 0)).toBeCloseTo(-3, 6);
  });
});

describe("isletTone", () => {
  it("is sand at the water and grass on the crown", () => {
    const sand = isletTone(0.3, 0.5);
    const grass = isletTone(3, 0.2);
    const scrub = isletTone(3, 0.9);
    expect(sand.r).toBeGreaterThan(sand.g * 0.9);
    expect(grass.g).toBeGreaterThan(grass.r);
    expect(scrub.g).toBeLessThan(grass.g);
  });
});

describe("isletGeometry", () => {
  const geometry = isletGeometry(SHAPE);

  it("lays one tone on every vertex and faces up", () => {
    const position = geometry.getAttribute("position");
    expect(geometry.getAttribute("color").count).toBe(position.count);
    expect(geometry.getAttribute("normal").getY(0)).toBeGreaterThan(0.5);
  });
});
