import { describe, expect, it } from "@effect/vitest";
import {
  clockTime,
  skyAt,
} from "@repo/design-system/components/contents/physics/renewable-energy/storage/sky";

describe("skyAt", () => {
  it("stands in night while the roof makes no power", () => {
    for (const hour of [0, 3.25, 6, 18, 20, 23.75]) {
      const sky = skyAt(hour);
      expect(sky.night).toBe(true);
      expect(Math.hypot(...sky.toward)).toBeCloseTo(1, 9);
      expect(sky.toward[1]).toBeGreaterThan(0);
    }
  });

  it("raises the sun in the east, high at noon, and sets it in the west", () => {
    const morning = skyAt(7);
    const noon = skyAt(12);
    const evening = skyAt(17);
    expect(morning.night).toBe(false);
    expect(morning.toward[0]).toBeLessThan(0);
    expect(evening.toward[0]).toBeGreaterThan(0);
    expect(noon.toward[1]).toBeGreaterThan(morning.toward[1]);
    expect(noon.toward[0]).toBeCloseTo(0, 9);
    expect(Math.hypot(...noon.toward)).toBeCloseTo(1, 9);
  });
});

describe("clockTime", () => {
  it("writes the hour as a clock reads it, to the quarter hour", () => {
    expect(clockTime(3.25)).toBe("03:15");
    expect(clockTime(20)).toBe("20:00");
    expect(clockTime(23.9)).toBe("00:00");
    expect(clockTime(6.5)).toBe("06:30");
  });
});
