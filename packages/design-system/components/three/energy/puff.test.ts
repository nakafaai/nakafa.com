// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  PUFF_STRIDE,
  placePuffs,
  puffPixels,
  puffsOf,
} from "@repo/design-system/components/three/energy/puff";
import { Array as Arr } from "effect";

const SHAPE = {
  drift: 0.04,
  height: 0.3,
  life: 2,
  mouth: 0.05,
  strength: 0.6,
  top: 0.2,
} as const;

describe("a plume of gas", () => {
  it("is soft: clear at the border of its picture and dense in its middle", () => {
    const size = 32;
    const pixels = puffPixels(size);
    const alpha = (x: number, y: number) => pixels[(y * size + x) * 4 + 3];
    expect(pixels).toHaveLength(size * size * 4);
    expect(alpha(0, 0)).toBe(0);
    expect(alpha(size / 2, size / 2)).toBeGreaterThan(120);
    expect(pixels[0]).toBe(255);
  });

  it("holds five floats a puff, and none for a count below zero", () => {
    expect(puffsOf(8)).toHaveLength(40);
    expect(puffsOf(-1)).toHaveLength(0);
  });

  it("rises no higher than its height, swells toward its top and never passes its strength", () => {
    const out = placePuffs(puffsOf(24), 3.7, SHAPE);
    const puffs = Arr.makeBy(24, (puff) => {
      const at = puff * PUFF_STRIDE;
      return { dense: out[at + 4], size: out[at + 3], up: out[at + 1] };
    });
    expect(
      Arr.every(puffs, (puff) => puff.up >= 0 && puff.up <= SHAPE.height)
    ).toBe(true);
    expect(
      Arr.every(
        puffs,
        (puff) => puff.size >= SHAPE.mouth && puff.size <= SHAPE.top
      )
    ).toBe(true);
    expect(
      Arr.every(
        puffs,
        (puff) => puff.dense >= 0 && puff.dense <= SHAPE.strength
      )
    ).toBe(true);
  });

  it("moves on as its clock runs", () => {
    const early = placePuffs(puffsOf(4), 0, SHAPE)[1];
    const later = placePuffs(puffsOf(4), 0.5, SHAPE)[1];
    expect(later).not.toBe(early);
  });
});
