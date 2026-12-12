import { describe, expect, it } from "@effect/vitest";
import {
  FIELDS,
  farmTone,
  paintFarmland,
} from "@repo/design-system/components/three/habitat/fields";
import { Array as Arr, HashSet } from "effect";

describe("farmTone", () => {
  it("paints the same land at the same place on every call", () => {
    expect(farmTone(40, 70, 256)).toEqual(farmTone(40, 70, 256));
  });

  it("keeps every channel within a byte", () => {
    for (let x = 0; x < 256; x += 7) {
      for (const channel of farmTone(x, x, 256)) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
    }
  });
});

describe("paintFarmland", () => {
  const size = FIELDS * 64;
  const texels = paintFarmland(size);

  it("fills every texel of the tile, opaque", () => {
    expect(texels.length).toBe(size * size * 4);
    expect(texels[3]).toBe(255);
    expect(texels.at(-1)).toBe(255);
  });

  it("draws hedgerows, tracks and roofs among the crops", () => {
    const tones = HashSet.fromIterable(
      Arr.map(
        Arr.range(0, texels.length / 4 - 1),
        (texel) =>
          `${texels[texel * 4]},${texels[texel * 4 + 1]},${texels[texel * 4 + 2]}`
      )
    );
    expect(HashSet.has(tones, "176,166,144")).toBe(true);
    expect(HashSet.has(tones, "158,150,128")).toBe(true);
    expect(HashSet.size(tones)).toBeGreaterThan(100);
  });
});
