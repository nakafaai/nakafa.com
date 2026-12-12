import { describe, expect, it } from "@effect/vitest";
import { owlForms } from "@repo/design-system/components/contents/biology/ecosystem/owl";
import { Array as Arr } from "effect";

/** The extent of a body's points along one axis. */
function spanOf(forms: ReturnType<typeof owlForms>, axis: 0 | 1 | 2) {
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

describe("owlForms", () => {
  it("spreads a barn owl's wings about 95 cm from tip to tip", () => {
    const owl = owlForms(0.5);
    const span = spanOf(owl, 2);
    const length = spanOf(owl, 0);

    expect(owl).toHaveLength(4);
    expect(span.max - span.min).toBeGreaterThan(0.85);
    expect(span.max - span.min).toBeLessThan(1.05);
    expect(length.max).toBeCloseTo(0.17, 2);
  });

  it("paints the wings buff above and white below", () => {
    const [, left] = owlForms(0.5);
    const colours = left?.color ?? new Float32Array();
    const reds = Arr.filter(
      Arr.fromIterable(colours),
      (_, index) => index % 3 === 0
    );

    expect(Arr.some(reds, (red) => red > 0.9)).toBe(true);
    expect(Arr.some(reds, (red) => red < 0.8)).toBe(true);
  });
});
