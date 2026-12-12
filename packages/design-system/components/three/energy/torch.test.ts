// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  beamCone,
  beamRadius,
  brightnessOf,
  CELL_LONG,
  CELLS_FROM,
  FOCUS,
  FRONT,
  SHELL,
  SPREAD,
} from "@repo/design-system/components/three/energy/torch";

describe("a two-cell flashlight", () => {
  it("fits its two cells in the barrel, ahead of the tail and behind the head", () => {
    expect(CELLS_FROM).toBeGreaterThan(SHELL[0][1]);
    expect(CELLS_FROM + CELL_LONG * 2).toBeLessThan(SHELL[1][1]);
    expect(FOCUS).toBeGreaterThan(SHELL[1][1]);
    expect(FOCUS).toBeLessThan(FRONT);
  });

  it("spreads its beam from the lens in a cone", () => {
    expect(beamRadius(0)).toBe(SPREAD.lens);
    expect(beamRadius(-1)).toBe(SPREAD.lens);
    expect(beamRadius(1)).toBeCloseTo(SPREAD.lens + SPREAD.slope, 10);
    expect(beamCone(0.5)).toEqual([
      [SPREAD.lens, FRONT],
      [beamRadius(0.5), FRONT + 0.5],
    ]);
  });

  it("looks as bright as the cube root of its light, full at 0.4 W", () => {
    expect(brightnessOf(0.4)).toBe(1);
    expect(brightnessOf(0.05)).toBeCloseTo(0.5, 10);
    expect(brightnessOf(-1)).toBe(0);
    expect(brightnessOf(3)).toBe(1);
  });
});
