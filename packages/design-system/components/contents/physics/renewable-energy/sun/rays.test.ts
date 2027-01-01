import { describe, expect, it } from "@effect/vitest";
import {
  RAYS_EACH_SIDE,
  rayTravel,
  traceRays,
} from "@repo/design-system/components/contents/physics/renewable-energy/sun/rays";
import { Array as Arr, Option } from "effect";

/** A flat 1.6 m panel with its face 1.4 m above the ground. */
const FLAT = { half: 0.8, middle: [0, 1.4] as const, tilt: 0 };

describe("rayTravel", () => {
  it("sends the rays toward +x and down at the sun's height", () => {
    const [x, y] = rayTravel(30);
    expect(x).toBeCloseTo(Math.sqrt(3) / 2, 9);
    expect(y).toBeCloseTo(-0.5, 9);
  });
});

describe("traceRays", () => {
  it("ends the middle ray on the panel's middle and the far rays on the ground", () => {
    const rays = traceRays(30, FLAT, 0.2);
    const middle = Arr.findFirst(
      rays,
      (ray) => Math.abs(ray.end[0]) < 1e-9 && Math.abs(ray.end[1] - 1.4) < 1e-9
    );
    expect(Option.map(middle, (ray) => ray.hits)).toEqual(Option.some(true));
    const missed = Arr.filter(rays, (ray) => !ray.hits);
    expect(missed.length).toBeGreaterThan(0);
    for (const ray of missed) {
      expect(ray.end[1]).toBeCloseTo(0, 9);
    }
    expect(rays.length).toBeLessThanOrEqual(RAYS_EACH_SIDE * 2 + 1);
  });

  it("leaves out rays that would start under the ground", () => {
    const low = traceRays(10, { ...FLAT, middle: [0, 0.3] }, 0.6);
    expect(low.length).toBeLessThan(RAYS_EACH_SIDE * 2 + 1);
    for (const ray of low) {
      expect(ray.start[1]).toBeGreaterThan(0);
    }
  });
});

describe("traceRays on the panel", () => {
  it("lands the most rays on the panel when it faces the sun square on", () => {
    const hits = (tilt: number) =>
      Arr.filter(traceRays(30, { ...FLAT, tilt }, 0.19), (ray) => ray.hits)
        .length;
    const facing = hits(Math.PI / 3);
    const flat = hits(0);
    expect(facing).toBe(9);
    expect(flat).toBe(5);
  });
});
