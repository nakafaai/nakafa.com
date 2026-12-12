import { describe, expect, it } from "@effect/vitest";
import {
  courseGrid,
  courseSteps,
  onSlope,
  RAFTERS,
  roofSpan,
  TILE,
  TILE_TOP,
  tileHeight,
} from "@repo/design-system/components/three/energy/roof";

/** A 6 m deep house with 2.7 m walls under a 30 degree roof that overhangs 0.4 m. */
const HOUSE = { depth: 6, overhang: 0.4, pitch: Math.PI / 6, walls: 2.7 };

describe("tileHeight", () => {
  it("runs from the pan to the roll and back across each pantile", () => {
    expect(tileHeight(0)).toBeCloseTo(0, 9);
    expect(tileHeight(TILE.wave / 2)).toBeCloseTo(TILE.rise, 9);
    expect(tileHeight(TILE.wave)).toBeCloseTo(0, 9);
  });
});

describe("courseGrid", () => {
  it("draws a skirt down the butt end and a wavy top back to the lap", () => {
    const { indices, positions, uvs } = courseGrid(TILE.wave * 2, 6);
    const stride = 13;
    expect(positions).toHaveLength(5 * stride * 3);
    expect(uvs).toHaveLength(5 * stride * 2);
    expect(indices).toHaveLength(3 * 12 * 6);
    expect(positions[1]).toBeCloseTo(-TILE.thick, 9);
    expect(positions[stride * 3 + 1]).toBeCloseTo(0, 9);
    expect(positions[5 * stride * 3 - 1]).toBeCloseTo(
      -(TILE.exposure + TILE.lap),
      9
    );
    expect(Math.max(...indices)).toBe(5 * stride - 1);
  });

  it("keeps at least one column on a sliver of roof", () => {
    expect(courseGrid(0.01, 1).positions).toHaveLength(5 * 2 * 3);
  });
});

describe("courseSteps", () => {
  it("starts at the eave and tucks the last course under the ridge", () => {
    expect(courseSteps(1)).toEqual([0, 0.3, 0.6, 0.7]);
    expect(courseSteps(0.1)).toEqual([0]);
  });
});

describe("roofSpan", () => {
  it("raises the ridge over the wall plate by half the depth times the pitch's tangent", () => {
    const span = roofSpan(HOUSE);
    expect(span.plate).toBeCloseTo(2.7 + RAFTERS, 9);
    expect(span.rise).toBeCloseTo(3 * Math.tan(Math.PI / 6), 9);
    expect(span.ridge).toBeCloseTo(span.plate + span.rise, 9);
    expect(span.length).toBeCloseTo(3.4 / Math.cos(Math.PI / 6), 9);
    expect(TILE_TOP).toBeGreaterThan(TILE.rise);
  });
});

describe("onSlope", () => {
  it("puts the ridge at the top and the eave out past the front wall", () => {
    const span = roofSpan(HOUSE);
    expect(onSlope(HOUSE, [0, 0, 0])).toEqual([0, span.ridge, 0]);
    const eave = onSlope(HOUSE, [1, 0, span.length]);
    expect(eave[0]).toBe(1);
    expect(eave[1]).toBeCloseTo(span.plate - 0.4 * Math.tan(Math.PI / 6), 9);
    expect(eave[2]).toBeCloseTo(3.4, 9);
  });
});
