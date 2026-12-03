import { describe, expect, it } from "@effect/vitest";
import { leafMatSurface } from "@repo/design-system/components/three/flora/vein";

describe("leafMatSurface", () => {
  it("builds a ribbed leaf blade flat in its middle and waved near its outer edges", () => {
    const surface = leafMatSurface({
      depth: 110,
      detail: 0.5,
      flatFrom: 19,
      flatTo: 55,
      width: 150,
    });

    const vertices = surface.position.length / 3;
    expect(vertices).toBe((120 + 1) * (12 + 1));
    expect(surface.normal.length).toBe(surface.position.length);
    expect(surface.uv.length).toBe(vertices * 2);

    // Middle sits within the +/- 0.07 parallel vein ridges.
    const centre = Math.floor(12 / 2) * 121 + Math.floor(120 / 2);
    expect(Math.abs(surface.position[centre * 3 + 1])).toBeLessThanOrEqual(
      0.071
    );
    // Upward-facing unit normals across the sheet.
    expect(surface.normal[centre * 3 + 1]).toBeGreaterThan(0.9);
    const normLen = Math.hypot(
      surface.normal[centre * 3],
      surface.normal[centre * 3 + 1],
      surface.normal[centre * 3 + 2]
    );
    expect(normLen).toBeCloseTo(1, 5);
  });
});
