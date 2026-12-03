import { describe, expect, it } from "@effect/vitest";
import {
  seedLayout,
  splitBeanPoint,
  splitBeanSurface,
} from "@repo/design-system/components/three/flora/bean";
import { Array as Arr } from "effect";

const SIZE = { high: 1.5, long: 2.7, wide: 2.1 } as const;

describe("splitBeanPoint", () => {
  it("keeps the domed back, flattens the split face, and curves into a kidney", () => {
    expect(splitBeanPoint(0, 1, 0, SIZE)[1]).toBeCloseTo(SIZE.high);
    expect(splitBeanPoint(0, -1, 0, SIZE)[1]).toBeCloseTo(SIZE.high * 0.07);
    expect(splitBeanPoint(1, 0, 0, SIZE)[0]).toBeCloseTo(SIZE.long);
    expect(splitBeanPoint(1, 0, 0, SIZE)[2]).toBeGreaterThan(
      splitBeanPoint(0, 0, 0, SIZE)[2]
    );
  });
});

describe("splitBeanSurface", () => {
  it("builds a smooth unit-normal mesh scaled to the stage detail budget", () => {
    const surface = splitBeanSurface(SIZE, 0.5);
    expect(surface.position.length).toBeGreaterThan(0);
    expect(surface.normal.length).toBe(surface.position.length);
    expect(surface.index.length).toBeGreaterThan(0);

    const len = Math.hypot(
      surface.normal[0],
      surface.normal[1],
      surface.normal[2]
    );
    expect(len).toBeCloseTo(1, 5);
  });
});

describe("seedLayout", () => {
  it("builds transform matrices and blended colours for both domed and split-face-up seeds", () => {
    const { colors, matrices } = seedLayout(
      [
        { domed: true, turn: 0.2, x: -3, y: 2 },
        { domed: false, turn: 1.1, x: 4, y: -1 },
      ],
      SIZE.high,
      "#e5cb8d",
      "#b58f48"
    );

    expect(matrices).toHaveLength(32);
    expect(colors).toHaveLength(6);
    expect(matrices[13]).toBeCloseTo(0);
    expect(matrices[16 + 13]).toBeCloseTo(SIZE.high);
    expect(Arr.every(Arr.fromIterable(colors), (v) => v >= 0 && v <= 1)).toBe(
      true
    );
  });
});
