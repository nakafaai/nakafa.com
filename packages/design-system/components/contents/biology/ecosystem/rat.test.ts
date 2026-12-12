import { describe, expect, it } from "@effect/vitest";
import { ratForms } from "@repo/design-system/components/contents/biology/ecosystem/rat";
import { Array as Arr } from "effect";

/** The extent of a body's points along one axis. */
function spanOf(forms: ReturnType<typeof ratForms>, axis: 0 | 1 | 2) {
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

describe("ratForms", () => {
  it("builds a rat about 18 cm long that stands on the ground, tail behind", () => {
    const rat = ratForms(0.5);
    const length = spanOf(rat, 0);
    const height = spanOf(rat, 1);

    expect(rat).toHaveLength(8);
    expect(length.max).toBeCloseTo(0.109, 2);
    expect(length.min).toBeLessThan(-0.25);
    // Its paws press a few millimetres into the soft soil of the paddy.
    expect(height.min).toBeGreaterThan(-0.008);
    expect(height.max).toBeLessThan(0.08);
  });
});
