import { describe, expect, it } from "@effect/vitest";
import {
  BAFFLE_PROFILE,
  BUS,
  BUS_RIBS,
  BUS_SIDES,
  CERES_PROFILE,
  DISH_PROFILE,
  NOZZLE_PROFILE,
  octagonalBus,
  SOLAR_WING,
  solarBayCenters,
  THRUSTERS,
} from "@repo/design-system/components/three/habitat/craft";
import { Array as Arr, Option } from "effect";

describe("octagonalBus", () => {
  it("builds a closed flat-faceted octagonal prism with bevelled ends and unit normals", () => {
    const hull = octagonalBus(BUS.length, BUS.radius, BUS.bevel, 8);
    // 8 sides x (2 cap triangles + 3 quad bands x 2 triangles) = 64 triangles = 192 vertices
    expect(hull.positions.length).toBe(BUS_SIDES * 8 * 3 * 3);
    expect(hull.normals.length).toBe(hull.positions.length);
    expect(hull.uvs.length).toBe((hull.positions.length / 3) * 2);

    const zs = Arr.makeBy(
      hull.positions.length / 3,
      (vertex) => hull.positions[vertex * 3 + 2]
    );
    expect(Math.min(...zs)).toBeCloseTo(-BUS.length / 2);
    expect(Math.max(...zs)).toBeCloseTo(BUS.length / 2);

    for (let vertex = 0; vertex < hull.normals.length / 3; vertex += 1) {
      const length = Math.hypot(
        hull.normals[vertex * 3],
        hull.normals[vertex * 3 + 1],
        hull.normals[vertex * 3 + 2]
      );
      expect(length).toBeCloseTo(1, 5);
    }
  });

  it("handles degenerate zero-dimension input without NaN normals", () => {
    const empty = octagonalBus(0, 0, 0, 1);
    expect(Arr.every(Arr.fromIterable(empty.normals), Number.isFinite)).toBe(
      true
    );
  });
});

describe("spacecraft layout", () => {
  it("spaces the five solar array bays cleanly along the cantilevered wing", () => {
    const centers = solarBayCenters();
    expect(centers).toHaveLength(SOLAR_WING.bays);
    expect(centers[0]).toBeGreaterThan(SOLAR_WING.rootZ);
    const last = Option.getOrThrow(Arr.last(centers));
    expect(last + SOLAR_WING.panelLength / 2).toBeLessThan(0.65);
    expect(centers[1] - centers[0]).toBeCloseTo(
      SOLAR_WING.panelLength + SOLAR_WING.gap
    );
  });

  it("defines turned instrument, dish and thruster profiles with positive spans", () => {
    expect(BUS_RIBS).toHaveLength(4);
    expect(THRUSTERS).toHaveLength(4);
    expect(DISH_PROFILE[0][0]).toBe(0);
    expect(BAFFLE_PROFILE[0][0]).toBe(0);
    expect(CERES_PROFILE[0][0]).toBe(0);
    expect(NOZZLE_PROFILE.length).toBeGreaterThan(4);
  });
});
