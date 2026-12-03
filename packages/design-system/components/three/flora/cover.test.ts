import { describe, expect, it } from "@effect/vitest";
import {
  frondPath,
  growFern,
  growLichen,
  growLitter,
  growMoss,
} from "@repo/design-system/components/three/flora/cover";
import { soilHeight } from "@repo/design-system/components/three/flora/crumb";
import { LEAF_STRIDE } from "@repo/design-system/components/three/flora/habit";
import { Array as Arr, Option } from "effect";

describe("ground cover", () => {
  it("roots each fern midrib and places paired leaflets beside it", () => {
    const fern = { fronds: 5, length: 0.36, pinnae: 9, seed: 14 };
    const path = frondPath(fern, 0);
    const growth = growFern(fern);
    expect(path).toHaveLength(fern.pinnae + 2);
    expect(path[0]).toEqual([0, 0, 0]);
    expect(path[1]?.[1]).toBeGreaterThan(0);
    const [beforeTip, tip] = Arr.takeRight(path, 2);
    expect(tip?.[1]).toBeLessThan(Number(beforeTip?.[1]));
    expect(growth.limbs).toHaveLength(fern.fronds);
    expect(growth.limbs[0]?.path).toEqual(path);
    expect(growth.leaves).toHaveLength(
      fern.fronds * fern.pinnae * 2 * LEAF_STRIDE
    );
    expect(Arr.take(growth.leaves, 3)).toEqual(path[1]);
    expect(Arr.take(Arr.drop(growth.leaves, LEAF_STRIDE), 3)).toEqual(path[1]);
    expect(Arr.take(Arr.drop(growth.leaves, 3), 3)).not.toEqual(
      Arr.take(Arr.drop(growth.leaves, LEAF_STRIDE + 3), 3)
    );
  });

  it("anchors upright moss shoots to the soil profile", () => {
    const moss = {
      blade: 0.015,
      count: 40,
      heap: 0.045,
      radius: 0.2,
      seed: 12,
    };
    const leaves = growMoss(moss);
    expect(leaves).toHaveLength(moss.count * LEAF_STRIDE);
    for (const [x, y, z, , rise] of Arr.chunksOf(leaves, LEAF_STRIDE)) {
      expect(Math.hypot(Number(x), Number(z))).toBeLessThan(moss.radius);
      expect(y).toBe(soilHeight(moss, Number(x), Number(z)));
      expect(rise).toBeGreaterThan(0.7);
    }
  });

  it("spreads progressively larger lichen lobes against the substrate", () => {
    const lichen = { lobes: 22, radius: 0.2, seed: 11 };
    const leaves = Arr.chunksOf(growLichen(lichen), LEAF_STRIDE);
    expect(leaves).toHaveLength(lichen.lobes);
    expect(leaves[0]?.[9]).toBeLessThan(
      Number(Option.getOrThrow(Arr.last(leaves))[9])
    );
    for (const [x, y, z, , rise] of leaves) {
      expect(Math.hypot(Number(x), Number(z))).toBeLessThan(lichen.radius);
      expect(y).toBeLessThan(0.005);
      expect(rise).toBeLessThan(0.23);
    }
  });

  it("scatters fallen leaves near the soil in stable poses", () => {
    const litter = { blade: 0.055, count: 30, radius: 0.4, seed: 23 };
    const leaves = growLitter(litter);
    expect(leaves).toEqual(growLitter(litter));
    expect(leaves).not.toEqual(growLitter({ ...litter, seed: 24 }));
    expect(leaves).toHaveLength(litter.count * LEAF_STRIDE);
    for (const [x, y, z, , rise] of Arr.chunksOf(leaves, LEAF_STRIDE)) {
      expect(Math.hypot(Number(x), Number(z))).toBeLessThan(litter.radius);
      expect(y).toBeGreaterThanOrEqual(0.003);
      expect(y).toBeLessThan(0.011);
      expect(rise).toBeLessThan(0.4);
    }
  });
});
