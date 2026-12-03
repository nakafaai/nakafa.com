// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  REAM_SIZE,
  reamEdgeRepeat,
  reamHeight,
  reamInsetHeight,
  SHEETS_PER_TILE,
} from "@repo/design-system/components/three/instrument/sheets";

describe("paper ream geometry", () => {
  it("computes physical stack height in millimetres", () => {
    expect(reamHeight(10, 0.104)).toBeCloseTo(1.04, 12);
    expect(reamHeight(500, 0.104)).toBeCloseTo(52, 12);
    expect(reamHeight(1000, 0.104)).toBeCloseTo(104, 12);
    expect(REAM_SIZE.wide).toBeGreaterThan(REAM_SIZE.deep);
  });

  it("maps edge texture repeats 1:1 to individual sheet thickness", () => {
    const height = reamHeight(SHEETS_PER_TILE, 0.104);
    expect(reamEdgeRepeat(height, 0.104)).toBeCloseTo(1, 12);
    expect(reamEdgeRepeat(reamHeight(1000, 0.104), 0.104)).toBeCloseTo(
      1000 / SHEETS_PER_TILE,
      12
    );
  });

  it("clamps thin stacks near the bench datum and centres taller stacks on their top sheet", () => {
    expect(reamInsetHeight(1.04, 11)).toBeCloseTo(3.74, 12);
    expect(reamInsetHeight(52, 11)).toBe(52);
    expect(reamInsetHeight(104, 11)).toBe(104);
  });
});
