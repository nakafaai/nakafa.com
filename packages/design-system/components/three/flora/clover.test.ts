import { describe, expect, it } from "@effect/vitest";
import { growClover } from "@repo/design-system/components/three/flora/clover";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Color } from "three";

describe("growClover", () => {
  it("grows grounded stems, green leaflets and pale flower heads reproducibly", () => {
    const patch = growClover(21);
    const same = growClover(21);
    const other = growClover(5);
    const position = patch.getAttribute("position");
    const color = patch.getAttribute("color");
    const flower = new Color(FLORA_COLORS.cloverBloom);
    patch.computeBoundingBox();

    expect(patch.boundingBox?.min.y).toBeCloseTo(0, 2);
    expect(patch.boundingBox?.max.y).toBeGreaterThan(0.13);
    expect(patch.index).toBeNull();
    expect(patch.getAttribute("normal").count).toBe(position.count);
    expect(color.count).toBe(position.count);
    expect(color.array).toContainEqual(expect.closeTo(flower.r, 1));
    expect(position.array).toEqual(same.getAttribute("position").array);
    expect(position.getX(15)).not.toBe(other.getAttribute("position").getX(15));
  });
});
