import { describe, expect, it } from "@effect/vitest";
import {
  crownGeometry,
  crownReach,
} from "@repo/design-system/components/three/flora/crown";

describe("crownReach", () => {
  it("answers the same reach for the same direction and crown", () => {
    expect(crownReach(0.6, 0.0, 0.8, 3)).toBe(crownReach(0.6, 0.0, 0.8, 3));
  });

  it("stays between the least reach and the deepest lump", () => {
    for (let step = 0; step < 40; step += 1) {
      const turn = (step / 40) * 2 * Math.PI;
      const reach = crownReach(Math.cos(turn), 0.2, Math.sin(turn), 5);
      expect(reach).toBeGreaterThanOrEqual(0.74);
      expect(reach).toBeLessThanOrEqual(1.24);
    }
  });
});

describe("crownGeometry", () => {
  const geometry = crownGeometry(2);
  const position = geometry.getAttribute("position");

  it("shares its vertices between faces, so it shades smoothly", () => {
    expect(geometry.getIndex()).not.toBeNull();
    expect(geometry.getAttribute("normal").count).toBe(position.count);
    expect(geometry.getAttribute("color").count).toBe(position.count);
  });

  it("sits flatter underneath than on top", () => {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    expect(box).not.toBeNull();
    expect(-(box?.min.y ?? 0)).toBeLessThan(box?.max.y ?? 0);
    expect(box?.max.x ?? 0).toBeGreaterThan(box?.max.y ?? 0);
  });

  it("is lighter on top than underneath", () => {
    const color = geometry.getAttribute("color");
    let top = 0;
    let under = 0;
    for (let index = 0; index < position.count; index += 1) {
      if (position.getY(index) > 0.5) {
        top = Math.max(top, color.getY(index));
      }
      if (position.getY(index) < -0.3) {
        under = Math.max(under, color.getY(index));
      }
    }
    expect(top).toBeGreaterThan(under);
  });
});
