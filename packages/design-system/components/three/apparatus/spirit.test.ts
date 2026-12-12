// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BORE,
  markAt,
  ROD,
  SCALE,
  spiritAt,
} from "@repo/design-system/components/three/apparatus/spirit";

describe("a spirit-in-glass thermometer", () => {
  it("rises two millimetres for every degree", () => {
    expect(markAt(10) - markAt(0)).toBeCloseTo(0.02, 10);
    expect(markAt(100) - markAt(25)).toBeCloseTo(0.15, 10);
  });

  it("keeps its whole scale on the stem, above the bulb", () => {
    expect(markAt(SCALE.from)).toBeGreaterThan(BORE.foot);
    expect(markAt(SCALE.to)).toBeLessThan(ROD[5][1]);
  });

  it("holds the spirit within the scale past either end", () => {
    expect(spiritAt(55)).toBe(markAt(55));
    expect(spiritAt(-40)).toBe(markAt(SCALE.from));
    expect(spiritAt(400)).toBe(markAt(SCALE.to));
  });
});
