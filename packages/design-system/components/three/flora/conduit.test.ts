import { describe, expect, it } from "@effect/vitest";
import {
  BORE,
  buildConduit,
  buildGuards,
  buildLignin,
  buildVaporTexture,
  CROWN,
} from "@repo/design-system/components/three/flora/conduit";
import { Array as Arr, Option } from "effect";

describe("xylem anatomy", () => {
  it("brings roots to the soil and continues the bark and sapwood to the crown", () => {
    const { roots, bark, wood } = buildConduit();
    roots.computeBoundingBox();
    bark.computeBoundingBox();
    wood.computeBoundingBox();

    expect(roots.boundingBox?.min.y).toBeLessThan(0.01);
    expect(roots.boundingBox?.max.x).toBeGreaterThan(0.48);
    expect(bark.boundingBox?.max.y).toBeCloseTo(CROWN, 2);
    expect(wood.boundingBox?.max.y).toBeCloseTo(CROWN, 1);
    expect(bark.boundingBox?.max.x).toBeGreaterThan(
      Number(wood.boundingBox?.max.x)
    );
  });

  it("places annular, spiral and pitted lignin at successively higher levels", () => {
    const { rings, spiral, pits } = buildLignin();
    expect(rings).toHaveLength(7);
    expect(pits).toHaveLength(54);
    expect(pits[0]?.place[0]).toBeCloseTo(-BORE, 2);
    const topRing = Option.getOrThrow(Arr.last(rings));
    topRing.computeBoundingBox();
    spiral.computeBoundingBox();
    expect(spiral.boundingBox?.min.y).toBeGreaterThan(
      Number(topRing?.boundingBox?.max.y)
    );
    expect(spiral.boundingBox?.max.y).toBeLessThan(Number(pits[0]?.place[1]));
  });

  it("fades transpiration vapor to transparent at the plume boundaries", () => {
    const texture = buildVaporTexture();
    const { data, width } = texture.image;
    expect(data?.[3]).toBe(0);
    expect(data?.[16 * width * 4 + 3]).toBe(0);
    expect(data?.[(16 * width + 16) * 4 + 3]).toBeGreaterThan(30);
  });

  it("gives the two guard cells a shared pore along the middle", () => {
    const guards = buildGuards();
    guards.computeBoundingBox();
    expect(guards.boundingBox?.min.x).toBeLessThan(-0.04);
    expect(guards.boundingBox?.max.x).toBeGreaterThan(0.04);
    expect(guards.boundingBox?.max.z).toBeGreaterThan(0.06);
  });
});
