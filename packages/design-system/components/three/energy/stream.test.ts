// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BEAD_PACE,
  beadAt,
  HEAD,
  headLength,
  headOutline,
} from "@repo/design-system/components/three/energy/stream";

describe("an arrow of flowing energy", () => {
  it("heads a long arrow in proportion to its shaft", () => {
    expect(headLength(0.01, 1)).toBeCloseTo(0.01 * HEAD.long, 10);
  });

  it("never lets the head take more than part of a short arrow", () => {
    expect(headLength(0.1, 0.2)).toBeCloseTo(0.08, 10);
  });

  it("turns the head from a base wider than the shaft to a point", () => {
    const outline = headOutline(0.01, 0.03);
    expect(outline[1][0]).toBeGreaterThan(0.01);
    expect(outline[2]).toEqual([0, 0.03]);
  });

  it("spaces the beads evenly and starts each again at the tail", () => {
    expect(beadAt(0, 0, 4, 1)).toBe(0);
    expect(beadAt(0, 1, 4, 1)).toBeCloseTo(0.25, 10);
    expect(beadAt(0.5, 3, 4, 1)).toBeCloseTo(0.25, 10);
    expect(beadAt(-0.1, 0, 4, 1)).toBeCloseTo(0.9, 10);
    expect(beadAt(BEAD_PACE, 0, 2, 0)).toBe(0);
  });
});
