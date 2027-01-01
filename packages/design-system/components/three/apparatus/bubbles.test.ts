// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BUBBLE_STRIDE,
  bubblesOf,
  placeBubbles,
} from "@repo/design-system/components/three/apparatus/bubbles";
import { Array as Arr } from "effect";

const COLUMN = { depth: 0.06, radius: 0.07, share: 1 } as const;

/** The radius of every bubble in a written column. */
function sizes(out: Float32Array) {
  return Arr.makeBy(
    out.length / BUBBLE_STRIDE,
    (bubble) => out[bubble * BUBBLE_STRIDE + 3]
  );
}

describe("bubbles in water heated from below", () => {
  it("holds four floats a bubble, and none for a count below zero", () => {
    expect(bubblesOf(12)).toHaveLength(48);
    expect(bubblesOf(-2)).toHaveLength(0);
  });

  it("rises only as many bubbles as the water is near its boil", () => {
    const cold = sizes(placeBubbles(bubblesOf(40), 1, { ...COLUMN, share: 0 }));
    const warm = sizes(
      placeBubbles(bubblesOf(40), 1, { ...COLUMN, share: 0.25 })
    );
    const boiling = sizes(placeBubbles(bubblesOf(40), 1, COLUMN));
    expect(Arr.filter(cold, (size) => size > 0)).toHaveLength(0);
    expect(Arr.filter(warm, (size) => size > 0)).toHaveLength(10);
    expect(Arr.filter(boiling, (size) => size > 0)).toHaveLength(40);
  });

  it("keeps every bubble inside the water", () => {
    const out = placeBubbles(bubblesOf(30), 7.3, COLUMN);
    const inside = Arr.every(Arr.range(0, 29), (bubble) => {
      const at = bubble * BUBBLE_STRIDE;
      return (
        Math.hypot(out[at], out[at + 2]) < COLUMN.radius &&
        out[at + 1] - out[at + 3] >= 0 &&
        out[at + 1] + out[at + 3] <= COLUMN.depth
      );
    });
    expect(inside).toBe(true);
  });

  it("keeps to a squeezed floor when the column is shallow toward the reader", () => {
    const out = placeBubbles(bubblesOf(30), 3.1, { ...COLUMN, deep: 0.005 });
    const flat = Arr.every(
      Arr.range(0, 29),
      (bubble) => Math.abs(out[bubble * BUBBLE_STRIDE + 2]) <= 0.005
    );
    expect(flat).toBe(true);
  });

  it("draws no bubble in water too shallow to hold one", () => {
    const out = placeBubbles(bubblesOf(5), 2, { ...COLUMN, depth: 0.004 });
    expect(Arr.every(sizes(out), (size) => size === 0)).toBe(true);
  });
});
