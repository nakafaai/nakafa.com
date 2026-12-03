import { describe, expect, it } from "@effect/vitest";
import {
  boulderMesh,
  boulderReach,
} from "@repo/design-system/components/three/flora/boulder";
import { Array as Arr } from "effect";

describe("boulder", () => {
  const boulder = { crag: 0.55, rows: 8, seed: 11, squat: 0.5 };

  it("wraps mineral ledges continuously around the rock and changes with the specimen", () => {
    const reach = boulderReach(boulder, 0, 0.4);
    expect(reach).toBeCloseTo(boulderReach(boulder, 1, 0.4), 12);
    expect(reach).not.toBe(boulderReach({ ...boulder, seed: 14 }, 0, 0.4));
    expect(boulderReach({ ...boulder, crag: 0 }, 0.39, 0.4)).toBe(1);
  });

  it("builds a grounded surface with unit normals and valid faces", () => {
    const mesh = boulderMesh(boulder);
    const columns = 3 * boulder.rows;
    const vertices = (boulder.rows + 1) * (columns + 1);
    expect(mesh.positions).toHaveLength(vertices * 3);
    expect(mesh.uvs).toHaveLength(vertices * 2);
    expect(mesh.indices).toHaveLength(boulder.rows * columns * 6);
    expect(Math.max(...mesh.indices)).toBeLessThan(vertices);
    expect(mesh.positions[1]).toBeLessThan(0);
    expect(Arr.takeRight(mesh.positions, 3)[1]).toBeGreaterThan(0.35);
    for (const [x, y, z] of Arr.chunksOf(mesh.normals, 3)) {
      expect(Math.hypot(Number(x), Number(y), Number(z))).toBeCloseTo(1);
    }
  });
});
