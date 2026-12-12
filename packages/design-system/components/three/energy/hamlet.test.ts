// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BOARD,
  CHART,
  daylight,
  EAVE,
  GABLE,
  HOUR_PITCH,
  HOUSE,
  HOUSES,
  hourAt,
  isLit,
  PITCH,
  SLOPE,
} from "@repo/design-system/components/three/energy/hamlet";
import { Array as Arr, Order } from "effect";

describe("a model village on a mini-grid", () => {
  it("stands ten houses on the board, clear of each other and of the chart", () => {
    expect(HOUSES).toHaveLength(10);
    for (const [x, y, z] of HOUSES) {
      expect(y).toBe(0);
      expect(Math.abs(x) + HOUSE.wide / 2 + EAVE).toBeLessThan(BOARD.long / 2);
      expect(z + HOUSE.deep / 2).toBeLessThan(BOARD.deep / 2);
      expect(z - HOUSE.deep / 2).toBeGreaterThan(CHART.back);
    }
    const sorted = Arr.sort(
      Arr.map(HOUSES, ([x]) => x),
      Order.number
    );
    const gaps = Arr.zipWith(Arr.drop(sorted, 1), sorted, (b, a) => b - a);
    expect(Math.min(...gaps)).toBeGreaterThan(0);
  });

  it("roofs each house with two slopes meeting at the ridge over its gables", () => {
    expect(GABLE[3]).toEqual([0, HOUSE.ridge]);
    expect(Math.tan(PITCH) * (HOUSE.wide / 2)).toBeCloseTo(
      HOUSE.ridge - HOUSE.wall,
      10
    );
    expect(SLOPE - EAVE).toBeCloseTo(HOUSE.wide / 2 / Math.cos(PITCH), 10);
  });

  it("spaces the 24 hourly columns from the first to the last", () => {
    expect(hourAt(0)).toBe(CHART.first);
    expect(hourAt(23)).toBeCloseTo(CHART.last, 10);
    expect(HOUR_PITCH).toBeGreaterThan(0);
    expect(Math.abs(CHART.first)).toBeLessThan(BOARD.long / 2);
  });

  it("is dark at night, brightest at noon", () => {
    expect(daylight(0)).toBe(0);
    expect(daylight(12)).toBeCloseTo(1, 10);
    expect(daylight(20)).toBe(0);
  });

  it("lights the houses after dusk only while the grid keeps up", () => {
    expect(isLit(1, 19, true)).toBe(true);
    expect(isLit(1, 19, false)).toBe(false);
    expect(isLit(1, 12, true)).toBe(false);
    expect(isLit(2, 19, true)).toBe(false);
  });
});
