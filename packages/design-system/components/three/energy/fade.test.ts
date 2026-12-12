// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { fadePixels } from "@repo/design-system/components/three/energy/fade";

describe("the fade of light along a glowing body", () => {
  it("is full at its start, gone at its end and falls on the way", () => {
    const strip = fadePixels(5, 1);
    expect(strip).toHaveLength(20);
    expect(strip[0]).toBe(255);
    expect(strip[19]).toBe(0);
    expect(strip[8]).toBe(128);
  });

  it("falls faster for a steeper fall, and paints nothing for no steps", () => {
    expect(fadePixels(5, 2)[8]).toBeLessThan(fadePixels(5, 1)[8]);
    expect(fadePixels(0, 1)).toHaveLength(0);
    expect(fadePixels(1, 1)[3]).toBe(255);
  });
});
