// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BED,
  CREST,
  HOUSE,
  INTAKE,
  PENSTOCK,
  parcelAt,
  SCALE,
  surfaceAt,
} from "@repo/design-system/components/three/energy/hydro";

describe("a cutaway model of a hydropower dam", () => {
  it("raises the reservoir one model metre for every 400 m of head over the turbine", () => {
    expect(surfaceAt(0)).toBe(HOUSE.turbine);
    expect(surfaceAt(SCALE) - surfaceAt(0)).toBeCloseTo(1, 10);
  });

  it("holds the highest head under its crest and the lowest over its intake", () => {
    expect(surfaceAt(100)).toBeLessThan(CREST);
    expect(surfaceAt(20)).toBeGreaterThan(INTAKE[1]);
    expect(CREST - BED).toBeCloseTo(108 / SCALE, 10);
  });

  it("carries a parcel from the intake to the turbine along the penstock", () => {
    expect(parcelAt(0)).toEqual(INTAKE);
    expect(parcelAt(-1)).toEqual(INTAKE);
    expect(parcelAt(1)).toEqual(PENSTOCK.points[4]);
    const middle = parcelAt(0.5);
    expect(middle[0]).toBeGreaterThan(INTAKE[0]);
    expect(middle[0]).toBeLessThan(HOUSE.at);
  });
});
