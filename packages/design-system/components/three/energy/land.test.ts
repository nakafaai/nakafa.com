import { describe, expect, it } from "@effect/vitest";
import {
  landGeometry,
  landHeight,
  ringShare,
} from "@repo/design-system/components/three/energy/land";

const HILL = { drop: 1.2, plateau: 0.05, radius: 7, rough: 0.03 } as const;
const BEACH = {
  at: [-26.83, 0, -54.78] as const,
  land: { drop: 0.45, plateau: 0.9887, radius: 62, rough: 0.03 },
} as const;

describe("landHeight", () => {
  it("is level on the plateau, where the turbine's foundation stands", () => {
    expect(landHeight(HILL, 0, 0)).toBeCloseTo(0, 9);
    expect(landHeight(HILL, 0.2, -0.2)).toBeCloseTo(0, 9);
  });

  it("falls by the drop to the rim and stays there beyond it", () => {
    expect(landHeight(HILL, HILL.radius, 0)).toBeCloseTo(-HILL.drop, 9);
    expect(landHeight(HILL, 0, 2 * HILL.radius)).toBeCloseTo(-HILL.drop, 9);
    expect(landHeight(HILL, 3, 1)).toBeLessThan(0);
    expect(landHeight(HILL, 3, 1)).toBeGreaterThan(-HILL.drop);
  });
});

describe("ringShare", () => {
  it("spends a quarter of the rings on the plateau and the rest on the slope", () => {
    expect(ringShare(BEACH.land, 0)).toBe(0);
    expect(ringShare(BEACH.land, 14)).toBeCloseTo(BEACH.land.plateau, 9);
    expect(ringShare(BEACH.land, 7)).toBeCloseTo(BEACH.land.plateau / 2, 9);
    expect(ringShare(BEACH.land, 35)).toBeCloseTo(
      BEACH.land.plateau + (1 - BEACH.land.plateau) / 2,
      9
    );
    expect(ringShare(BEACH.land, 56)).toBeCloseTo(1, 9);
  });
});

describe("landGeometry", () => {
  it("meshes a rise that looks up, with its texture laid where the stage lays its ground's", () => {
    const geometry = landGeometry({ at: [0, 0, 0], land: HILL }, 144);
    const normal = geometry.getAttribute("normal");
    const uv = geometry.getAttribute("uv");
    geometry.computeBoundingBox();
    expect(normal.getY(14 * 129)).toBeGreaterThan(0.99);
    expect(normal.getY(35 * 129 + 7)).toBeGreaterThan(0.5);
    expect(geometry.boundingBox?.max.x).toBeCloseTo(HILL.radius, 6);
    expect([uv.getX(0), uv.getY(0)]).toEqual([0.5, 0.5]);
    expect(uv.getX(56 * 129)).toBeCloseTo(0.5 + HILL.radius / 144, 6);
  });

  it("lays the texture of a rise that stands off the middle from the middle all the same", () => {
    const uv = landGeometry(BEACH, 144).getAttribute("uv");
    expect(uv.getX(0)).toBeCloseTo(0.5 + BEACH.at[0] / 144, 6);
    expect(uv.getY(0)).toBeCloseTo(0.5 - BEACH.at[2] / 144, 6);
  });
});
