import { describe, expect, it } from "@effect/vitest";
import {
  trailDrawn,
  trailRibbon,
} from "@repo/design-system/components/three/overlay/ribbon";

describe("trailRibbon", () => {
  it("lays a straight trail half its width to each side of the path", () => {
    const ribbon = trailRibbon(
      [
        [0, 0],
        [10, 0],
      ],
      2
    );
    expect(Array.from(ribbon.positions)).toEqual([
      0, 0, -1, 0, 0, 1, 10, 0, -1, 10, 0, 1,
    ]);
    expect(ribbon.along).toEqual([0, 10]);
    expect(ribbon.indices).toEqual([0, 1, 2, 2, 1, 3]);
  });

  it("mitres a right-angled bend so both legs keep their width", () => {
    const ribbon = trailRibbon(
      [
        [0, 0],
        [4, 0],
        [4, 3],
      ],
      2
    );
    expect(ribbon.positions[6]).toBeCloseTo(5);
    expect(ribbon.positions[8]).toBeCloseTo(-1);
    expect(ribbon.positions[9]).toBeCloseTo(3);
    expect(ribbon.positions[11]).toBeCloseTo(1);
    expect(ribbon.along).toEqual([0, 4, 7]);
  });
});

describe("trailDrawn", () => {
  const along = [0, 4, 7];

  it("draws nothing before the trail starts", () => {
    expect(trailDrawn(along, -1)).toBe(0);
    expect(trailDrawn(along, 3)).toBe(0);
  });

  it("draws every leg already passed, and all of them at the end", () => {
    expect(trailDrawn(along, 4)).toBe(6);
    expect(trailDrawn(along, 9)).toBe(12);
  });
});
