import { describe, expect, it } from "@effect/vitest";
import { clearOf } from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import {
  copyTip,
  coursePlaces,
  courseSegments,
  labelGap,
  letterSpot,
  parkTrees,
} from "@repo/design-system/components/contents/physics/vector/orienteering/course";
import { Array as Arr } from "effect";

const MARKS = {
  a: { east: 20, north: 10 },
  b: { east: 80, north: 90 },
  c: { east: 120, north: -20 },
};

describe("course", () => {
  it("lists the start before the three controls", () => {
    expect(coursePlaces(MARKS)).toEqual([
      { east: 0, north: 0 },
      MARKS.a,
      MARKS.b,
      MARKS.c,
    ]);
  });

  it("moves the leg from A to B onto C", () => {
    expect(copyTip(MARKS)).toEqual({ east: 180, north: 60 });
    expect(courseSegments(MARKS)).toHaveLength(4);
  });
});

describe("letterSpot", () => {
  it("stands against the arrows that touch the mark", () => {
    expect(
      letterSpot({ east: 0, north: 0 }, [{ east: 10, north: 0 }], 5)
    ).toEqual({ east: -5, north: 0 });
  });

  it("goes north-west when nothing pulls it or the pulls cancel", () => {
    const spot = letterSpot(
      { east: 0, north: 0 },
      [
        { east: 0, north: 0 },
        { east: 4, north: 0 },
        { east: -4, north: 0 },
      ],
      2
    );
    expect(spot.east).toBeCloseTo(-Math.SQRT2, 9);
    expect(spot.north).toBeCloseTo(Math.SQRT2, 9);
  });
});

describe("labelGap", () => {
  const box = { height: 2, margin: 1, width: 10 };

  it("needs half the label's width beside a north arrow", () => {
    expect(
      labelGap({ east: 0, north: 0 }, { east: 0, north: 9 }, box)
    ).toBeCloseTo(6, 9);
  });

  it("needs half the label's height beside an east arrow or a point", () => {
    expect(
      labelGap({ east: 0, north: 0 }, { east: 9, north: 0 }, box)
    ).toBeCloseTo(2, 9);
    expect(labelGap({ east: 3, north: 3 }, { east: 3, north: 3 }, box)).toBe(2);
  });
});

describe("parkTrees", () => {
  const trees = parkTrees(MARKS, { east: [-70, 250], north: [-90, 160] }, 7);

  it("grows clumps of trees round the course", () => {
    expect(trees.length).toBeGreaterThan(20);
  });

  it("keeps every crown clear of every arrow and every mark", () => {
    for (const tree of trees) {
      expect(
        clearOf(tree, 7 + tree.spread / 2, [
          ...courseSegments(MARKS),
          ...Arr.map(coursePlaces(MARKS), (place) => [place, place] as const),
        ])
      ).toBe(true);
    }
  });
});
