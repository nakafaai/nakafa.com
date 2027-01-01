// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BLOCK,
  boreAt,
  DOME,
  domeOutline,
  SLURRY,
  slurryOutline,
} from "@repo/design-system/components/three/energy/dome";
import { Array as Arr, Option } from "effect";

describe("a cutaway model of a fixed-dome biogas digester", () => {
  it("is a round pit with straight sides under a hemispherical crown", () => {
    expect(boreAt(DOME.floor - 0.01)).toBe(0);
    expect(boreAt(DOME.floor + 0.01)).toBe(DOME.radius);
    expect(boreAt(DOME.spring + DOME.radius)).toBeCloseTo(0, 10);
    expect(boreAt(DOME.spring + DOME.radius + 0.01)).toBe(0);
    expect(boreAt(DOME.spring + DOME.radius / 2)).toBeCloseTo(
      DOME.radius * Math.sqrt(0.75),
      10
    );
  });

  it("is buried with soil over its crown", () => {
    const outline = domeOutline(0.014);
    const crown = Option.getOrThrow(Arr.last(outline));
    expect(crown[0]).toBe(0);
    expect(crown[1]).toBeLessThan(BLOCK.top);
    expect(outline[1][0]).toBeCloseTo(DOME.radius + 0.014, 10);
  });

  it("fills its lower part with slurry and leaves the crown for gas", () => {
    const slurry = slurryOutline();
    expect(slurry[4][1]).toBe(SLURRY);
    expect(SLURRY).toBeGreaterThan(DOME.spring);
    expect(SLURRY).toBeLessThan(DOME.spring + DOME.radius / 2);
    expect(slurry[3][0]).toBeLessThan(DOME.radius);
  });
});
