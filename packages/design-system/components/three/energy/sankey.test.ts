// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  bandOutline,
  ease,
} from "@repo/design-system/components/three/energy/sankey";
import { Array as Arr, Option } from "effect";

describe("a band of a Sankey chart", () => {
  it("leaves and lands level", () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBe(0.5);
    expect(ease(0.01)).toBeLessThan(0.01);
  });

  it("runs its top edge between the two points and its bottom one thickness under it", () => {
    const outline = bandOutline([0, 1], [2, 0.2], 0.3);
    const half = outline.length / 2;
    expect(outline[0]).toEqual([0, 1]);
    expect(outline[half - 1][0]).toBe(2);
    expect(outline[half - 1][1]).toBeCloseTo(0.2, 10);
    expect(outline[half][0]).toBe(2);
    expect(outline[half][1]).toBeCloseTo(-0.1, 10);
    expect(Option.getOrThrow(Arr.last(outline))).toEqual([0, 0.7]);
  });
});
