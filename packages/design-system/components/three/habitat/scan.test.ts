import { describe, expect, it } from "@effect/vitest";
import {
  swathBand,
  swathFan,
  swathTrack,
} from "@repo/design-system/components/three/habitat/scan";

const SPEC = {
  bandHalf: 0.02,
  from: [0.9, 1.3, 0.5] as const,
  halfSwath: 0.2,
  heading: [0, 1, 0] as const,
  planetRadius: 1.14,
  steps: 12,
  zenith: [1, 0, 0] as const,
};

describe("swathTrack", () => {
  it("sweeps symmetrically across the planet above the cloud deck", () => {
    const track = swathTrack(SPEC);
    expect(track).toHaveLength(SPEC.steps + 1);
    const middle = track[SPEC.steps / 2];
    const first = track[0];
    const last = track[SPEC.steps];

    expect(Math.hypot(...middle)).toBeCloseTo(SPEC.planetRadius * 1.014, 5);
    expect(first[0]).toBeCloseTo(last[0], 5);
    expect(first[2]).toBeCloseTo(-last[2], 5);
  });
});

describe("swathFan", () => {
  it("starts bright at the instrument and fades to zero at the ground track", () => {
    const fan = swathFan(SPEC);
    const trackStart = (1 + SPEC.steps + 1) * 3;

    expect(fan.positions[0]).toBeCloseTo(SPEC.from[0]);
    expect(fan.colors[0]).toBeGreaterThan(0.3);
    expect(fan.colors[3]).toBeGreaterThan(0);
    expect(fan.colors[3]).toBeLessThan(fan.colors[0]);
    expect(fan.colors[trackStart]).toBe(0);
    expect(fan.indices.length).toBe((SPEC.steps + SPEC.steps * 2) * 3);
  });
});

describe("swathBand", () => {
  it("brightens along the centre track and fades to zero at both edges and ends", () => {
    const band = swathBand(SPEC);
    const row = SPEC.steps + 1;
    const midCentre = (row + SPEC.steps / 2) * 3;
    const endCentre = row * 3;

    expect(band.colors[0]).toBe(0);
    expect(band.colors[endCentre]).toBe(0);
    expect(band.colors[midCentre]).toBeCloseTo(0.5);
    expect(band.colors[2 * row * 3]).toBe(0);
    expect(band.indices.length).toBe(SPEC.steps * 4 * 3);
  });
});
