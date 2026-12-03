// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  PENCIL,
  pencilBodyRadius,
  pencilParts,
} from "@repo/design-system/components/three/instrument/shaft";
import { Array as Arr, Option } from "effect";

describe("a sharpened hexagonal pencil", () => {
  it("spans its exact requested length from eraser end to graphite tip", () => {
    const parts = pencilParts(0.19);
    expect(parts.length).toBeCloseTo(0.19, 9);
    expect(parts.ferruleStart).toBe(PENCIL.eraser);
    expect(parts.bodyStart).toBeCloseTo(PENCIL.eraser + PENCIL.ferrule, 9);
    expect(parts.coneStart).toBeCloseTo(0.19 - PENCIL.cone, 9);
    expect(parts.leadStart).toBeCloseTo(0.19 - PENCIL.lead, 9);
    expect(parts.bodyEnd).toBeGreaterThan(parts.bodyStart);
    expect(
      parts.leadStart + (Option.getOrThrow(Arr.last(parts.leadProfile))[1] ?? 0)
    ).toBeCloseTo(0.19, 9);
  });

  it("clamps overly short requests to the minimum hardware length", () => {
    const minimum = PENCIL.eraser + PENCIL.ferrule + PENCIL.cone;
    const parts = pencilParts(0.01);
    expect(parts.length).toBeCloseTo(minimum, 9);
    expect(parts.bodyEnd).toBeCloseTo(parts.bodyStart, 9);
  });

  it("forms a flat-bottomed hexagonal cross-section along the barrel and closes its ends", () => {
    const parts = pencilParts(0.15);
    const radius = pencilBodyRadius(parts.bodyStart, parts.bodyEnd);
    const middle = (parts.bodyStart + parts.bodyEnd) / 2;
    expect(radius(parts.bodyStart, 0)).toBe(0);
    expect(radius(parts.bodyEnd, 0)).toBe(0);
    // Shoulder stations immediately inside both ends keep full flat thickness.
    expect(radius(parts.bodyStations[1] ?? middle, 0)).toBeCloseTo(
      PENCIL.flats,
      6
    );
    expect(
      radius(
        Option.getOrElse(
          Arr.get(parts.bodyStations, parts.bodyStations.length - 2),
          () => middle
        ),
        0
      )
    ).toBeCloseTo(PENCIL.flats, 6);
    // At angle = 0 (+y) and angle = pi (-y), a flat rests square to the desk.
    expect(radius(middle, 0)).toBeCloseTo(PENCIL.flats, 6);
    expect(radius(middle, Math.PI)).toBeCloseTo(PENCIL.flats, 6);
    // Corners stand farther from the axis than flats by 1 / cos(30 deg).
    expect(radius(middle, Math.PI / 6)).toBeCloseTo(
      PENCIL.flats / Math.cos(Math.PI / 6),
      6
    );
  });
});
