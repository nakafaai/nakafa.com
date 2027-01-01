import { describe, expect, it } from "@effect/vitest";
import {
  FRONTAGE,
  rowForms,
} from "@repo/design-system/components/contents/biology/epidemic/houses";
import type { Form } from "@repo/design-system/components/three/organism/form";
import { Array as Arr } from "effect";

/** The extent of some parts' points along one axis. */
function spanOf(forms: readonly Form[], axis: number) {
  const values = Arr.flatMap(forms, (form) =>
    Arr.filter(
      Arr.fromIterable(form.position),
      (_, index) => index % 3 === axis
    )
  );
  return {
    max: Arr.reduce(values, Number.NEGATIVE_INFINITY, (most, value) =>
      Math.max(most, value)
    ),
    min: Arr.reduce(values, Number.POSITIVE_INFINITY, (least, value) =>
      Math.min(least, value)
    ),
  };
}

/** How far forward a part reaches above the ground. */
function frontOf(form: Form | undefined) {
  const position = Arr.fromIterable(form?.position ?? []);
  return Arr.reduce(
    Arr.filter(
      Arr.range(0, position.length / 3 - 1),
      (point) => (position[point * 3 + 1] ?? 0) > 0
    ),
    Number.NEGATIVE_INFINITY,
    (most, point) => Math.max(most, position[point * 3 + 2] ?? most)
  );
}

describe("rowForms", () => {
  it("builds nine shophouses with their roofs, shop fronts and windows", () => {
    expect(rowForms(0.5)).toHaveLength(63);
  });

  it("stands the terrace behind its frontage, rooted in the ground and under 14 m tall", () => {
    const row = rowForms(0.5);
    const depth = spanOf(row, 2);
    const height = spanOf(row, 1);

    expect(depth.max).toBeLessThan(FRONTAGE + 1);
    expect(depth.max).toBeGreaterThan(FRONTAGE);
    expect(depth.min).toBeGreaterThan(FRONTAGE - 12);
    expect(height.min).toBeLessThan(-0.5);
    expect(height.max).toBeLessThan(14);
    expect(height.max).toBeGreaterThan(9);
  });

  it("sets each window a little proud of its wall above the ground", () => {
    const [walls, , , window] = rowForms(0.5);
    const wall = frontOf(walls);
    const pane = frontOf(window);

    expect(pane).toBeGreaterThan(wall);
    expect(pane - wall).toBeLessThan(0.15);
  });
});
