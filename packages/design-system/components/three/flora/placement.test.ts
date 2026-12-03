import { describe, expect, it } from "@effect/vitest";
import {
  colorStem,
  placeBlade,
} from "@repo/design-system/components/three/flora/placement";
import { BoxGeometry, Color, Vector3 } from "three";

describe("colored botanical surfaces", () => {
  it("clamps stem shading at the roots and the top", () => {
    const raw = new BoxGeometry(1, 2, 1);
    const shape = colorStem(raw, new Color("black"), new Color("white"), 0.5);

    expect(shape.index).toBeNull();
    expect(shape.getAttribute("uv")).toBeUndefined();
    expect(shape.getAttribute("position").count).toBe(36);
    const positions = shape.getAttribute("position");
    const shades = shape.getAttribute("color");
    for (let vertex = 0; vertex < positions.count; vertex += 1) {
      expect(shades.getX(vertex)).toBe(positions.getY(vertex) > 0 ? 1 : 0);
    }
  });

  it("places a vertical blade and paints its species mark", () => {
    const blade = placeBlade({
      base: new Color("black"),
      columns: 2,
      droop: 0.2,
      heading: 0.5,
      length: 0.18,
      mark: { at: () => 1, color: new Color("white") },
      origin: new Vector3(1, 2, 3),
      outline: "ovate",
      pitch: Math.PI / 2,
      rows: 8,
      tip: new Color("black"),
      width: 0.08,
    });
    blade.computeBoundingBox();
    expect(blade.boundingBox?.min.y).toBeCloseTo(2, 5);
    expect(blade.boundingBox?.max.y).toBeCloseTo(2.18, 5);
    expect(blade.boundingBox?.min.x).toBeLessThan(1);
    expect(blade.boundingBox?.max.x).toBeGreaterThan(1);
    expect(blade.getAttribute("color").getX(0)).toBeCloseTo(0.82);
  });
});
