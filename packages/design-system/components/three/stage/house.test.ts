import { describe, expect, it } from "@effect/vitest";
import {
  blockMesh,
  RISE,
  roofMesh,
  wallMesh,
} from "@repo/design-system/components/three/stage/house";
import { Array as Arr } from "effect";

describe("wallMesh", () => {
  it("raises the gable ends to the ridge and faces every wall out", () => {
    const walls = wallMesh();
    const heights = Arr.filter(
      Arr.fromIterable(walls.positions),
      (_, index) => index % 3 === 1
    );
    expect(Math.max(...heights)).toBeCloseTo(1 + RISE);
    expect(walls.indices).toHaveLength(2 * 6 + 2 * 9);
    expect(walls.normals[2]).toBeCloseTo(1);
  });
});

describe("roofMesh", () => {
  it("lays two slopes over the walls that face up", () => {
    const roof = roofMesh();
    expect(roof.indices).toHaveLength(12);
    const ups = Arr.filter(
      Arr.fromIterable(roof.normals),
      (_, index) => index % 3 === 1
    );
    for (const up of ups) {
      expect(up).toBeGreaterThan(0);
    }
  });
});

describe("blockMesh", () => {
  it("closes four walls and a flat top, every face looking out", () => {
    const block = blockMesh();
    expect(block.indices).toHaveLength(5 * 6);
    expect(block.normals[2]).toBeCloseTo(1);
    expect(block.normals.at(-2)).toBeCloseTo(1);
  });
});
