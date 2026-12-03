import { describe, expect, it } from "@effect/vitest";
import {
  growFern,
  growMoss,
} from "@repo/design-system/components/three/flora/patch";

describe("ground patches", () => {
  it("grows fern pinnae from a low crown into arching fronds", () => {
    const fern = growFern(21);
    fern.computeBoundingBox();

    expect(fern.boundingBox?.min.y).toBeCloseTo(0, 2);
    expect(fern.boundingBox?.max.y).toBeGreaterThan(0.2);
    expect(fern.boundingBox?.max.x).toBeGreaterThan(0.3);
    expect(fern.getAttribute("color").count).toBe(
      fern.getAttribute("normal").count
    );
  });

  it("grows the moss mat outward along the ground, with capsules above it", () => {
    const moss = growMoss(21);
    moss.computeBoundingBox();

    expect(moss.boundingBox?.min.y).toBeCloseTo(0, 5);
    expect(moss.boundingBox?.max.y).toBeGreaterThan(0.11);
    expect(moss.boundingBox?.max.y).toBeLessThan(0.15);
    expect(moss.boundingBox?.max.z).toBeGreaterThan(0.2);
    expect(moss.getAttribute("color").count).toBe(
      moss.getAttribute("position").count
    );
  });
});
