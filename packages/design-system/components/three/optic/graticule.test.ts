// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  RETICLE_ANCHOR,
  RETICLE_DUST,
  RETICLE_RADIUS,
  RETICLE_SPAN,
  reticleDivisionWidth,
  reticleTickLength,
  reticleTicks,
  specimenPlacement,
} from "@repo/design-system/components/three/optic/graticule";
import { Option } from "effect";

describe("ocular reticle scale", () => {
  it("divides the scale span evenly across the requested divisions", () => {
    const step = reticleDivisionWidth(100);
    expect(step * 100).toBeCloseTo(2 * RETICLE_RADIUS * RETICLE_SPAN, 12);
  });

  it("tiers tick heights every tenth and every fifth division", () => {
    expect(reticleTickLength(0)).toBeGreaterThan(reticleTickLength(5));
    expect(reticleTickLength(10)).toBe(reticleTickLength(0));
    expect(reticleTickLength(5)).toBeGreaterThan(reticleTickLength(1));
  });

  it("generates symmetric ticks from -span to +span with major flags every 10", () => {
    const ticks = reticleTicks(100);
    expect(ticks).toHaveLength(101);
    expect(Option.getOrThrow(Option.fromUndefinedOr(ticks[0])).x).toBeCloseTo(
      -RETICLE_RADIUS * RETICLE_SPAN,
      12
    );
    expect(Option.getOrThrow(Option.fromUndefinedOr(ticks[100])).x).toBeCloseTo(
      RETICLE_RADIUS * RETICLE_SPAN,
      12
    );
    expect(Option.getOrThrow(Option.fromUndefinedOr(ticks[20])).major).toBe(
      true
    );
    expect(Option.getOrThrow(Option.fromUndefinedOr(ticks[25])).major).toBe(
      false
    );
    expect(RETICLE_DUST.length).toBeGreaterThan(0);
  });

  it("aligns the specimen left edge on the anchor division and scales width by objective division", () => {
    const medium = specimenPlacement({
      diameter: 68.04,
      division: 10,
      divisions: 100,
    });
    const high = specimenPlacement({
      anchorDivision: 30,
      diameter: 68.04,
      division: 2.5,
      divisions: 100,
    });

    expect(medium.spanDivisions).toBeCloseTo(6.804, 6);
    expect(medium.leftX).toBeCloseTo(
      -RETICLE_RADIUS * RETICLE_SPAN +
        RETICLE_ANCHOR * reticleDivisionWidth(100),
      12
    );
    expect(medium.rightX - medium.leftX).toBeCloseTo(medium.width, 12);
    expect(medium.centerX).toBeCloseTo((medium.leftX + medium.rightX) / 2, 12);
    expect(high.width).toBeCloseTo(medium.width * 4, 12);
    expect(high.leftX).toBeLessThan(medium.leftX);
  });
});
