import { describe, expect, it } from "@effect/vitest";
import {
  AXLES,
  bodyOutline,
  cabinOutline,
  rimOutline,
  TRACK,
  tyreOutline,
  WHEEL,
} from "@repo/design-system/components/three/vehicle/hatch";
import { Array as Arr, Option } from "effect";

/** The tallest point of an outline. */
function topOf(points: readonly (readonly [number, number])[]) {
  return Math.max(...Arr.map(points, ([, up]) => up));
}

describe("bodyOutline", () => {
  const body = bodyOutline();

  it("runs 4 metres from bumper to bumper", () => {
    const along = Arr.map(body, ([x]) => x);
    expect(Math.max(...along) - Math.min(...along)).toBeCloseTo(4.05);
  });

  it("clears every tyre under its arch", () => {
    for (const axle of AXLES) {
      const over = Arr.filter(
        body,
        ([x, up]) => Math.abs(x - axle) < WHEEL.radius && up < 1
      );
      expect(over.length).toBeGreaterThan(0);
      for (const [x, up] of over) {
        expect(Math.hypot(x - axle, up - WHEEL.radius)).toBeGreaterThan(
          WHEEL.radius
        );
      }
    }
  });

  it("keeps its sills off the road and stops at the waist", () => {
    expect(Math.min(...Arr.map(body, ([, up]) => up))).toBeGreaterThan(0.15);
    expect(topOf(body)).toBeLessThan(1);
  });
});

describe("cabinOutline", () => {
  it("stands the roof about 1.5 metres up, inside the body's length", () => {
    const cabin = cabinOutline();
    expect(topOf(cabin)).toBeCloseTo(1.47);
    for (const [x] of cabin) {
      expect(Math.abs(x)).toBeLessThan(2);
    }
    expect(TRACK.cabin).toBeLessThan(TRACK.body);
  });
});

describe("tyreOutline and rimOutline", () => {
  it("turns a tyre to the wheel's radius and width round its rim", () => {
    const tyre = tyreOutline();
    const rim = rimOutline();
    const radii = Arr.map(tyre, ([radius]) => radius);
    expect(Math.max(...radii)).toBe(WHEEL.radius);
    expect(Math.min(...radii)).toBeCloseTo(
      Math.max(...Arr.map(rim, ([radius]) => radius))
    );
    const heights = Arr.map(tyre, ([, height]) => height);
    expect(Math.max(...heights) - Math.min(...heights)).toBeCloseTo(
      WHEEL.width
    );
  });

  it("closes the rim on its axle", () => {
    const rim = rimOutline();
    expect(Option.map(Arr.head(rim), ([radius]) => radius)).toEqual(
      Option.some(0)
    );
    expect(Option.map(Arr.last(rim), ([radius]) => radius)).toEqual(
      Option.some(0)
    );
  });
});
