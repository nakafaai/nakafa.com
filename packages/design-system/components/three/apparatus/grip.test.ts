// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BOWLING_RADIUS,
  boreOutline,
  capOutline,
  gripHoles,
  keepsFace,
} from "@repo/design-system/components/three/apparatus/grip";
import { Array as Arr, Option } from "effect";

const [thumb, finger] = gripHoles(0, 0);

/** The hole at one place of the grip, or a failure when it is missing. */
function hole(value: typeof thumb) {
  return Option.getOrThrow(Option.fromUndefinedOr(value));
}

describe("a bowling ball drilled for a conventional grip", () => {
  it("drills a wide thumb hole under two finger holes side by side", () => {
    const holes = gripHoles(0, 0);
    expect(holes).toHaveLength(3);
    expect(hole(thumb).radius).toBeGreaterThan(hole(finger).radius);
    expect(hole(thumb).axis[1]).toBeLessThan(0);
    expect(hole(finger).axis[1]).toBeGreaterThan(0);
    Arr.forEach(holes, (each) => {
      expect(Math.hypot(...each.axis)).toBeCloseTo(1, 9);
    });
  });

  it("leaves a window round each hole and keeps the shell elsewhere", () => {
    const holes = gripHoles(0, 0);
    expect(keepsFace(hole(thumb).axis, holes)).toBe(false);
    expect(keepsFace([0, 0, -2], holes)).toBe(true);
    expect(keepsFace([0, 3, 0], holes)).toBe(true);
  });

  it("turns a cap from beyond the window in to a lip at the hole's rim", () => {
    const cap = capOutline(hole(finger));
    const first = Option.getOrThrow(Arr.head(cap));
    const last = Option.getOrThrow(Arr.last(cap));
    expect(Math.hypot(...first)).toBeLessThan(BOWLING_RADIUS);
    expect(first[0]).toBeGreaterThan(hole(finger).radius * 1.15);
    expect(last[0]).toBeCloseTo(hole(finger).radius, 9);
    expect(last[1]).toBeLessThan(BOWLING_RADIUS);
  });

  it("bores from under the lip down to a flat bottom on the axis", () => {
    const bore = boreOutline(hole(thumb));
    const cap = capOutline(hole(thumb));
    const top = Option.getOrThrow(Arr.head(bore));
    const bottom = Option.getOrThrow(Arr.last(bore));
    expect(top).toEqual(Option.getOrThrow(Arr.last(cap)));
    expect(bottom).toEqual([0, BOWLING_RADIUS - hole(thumb).depth]);
  });
});
