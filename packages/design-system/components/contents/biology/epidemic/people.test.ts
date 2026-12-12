import { describe, expect, it } from "@effect/vitest";
import {
  leftBody,
  leftShirt,
  maskForms,
  rightBody,
  rightShirt,
} from "@repo/design-system/components/contents/biology/epidemic/people";
import type { Form } from "@repo/design-system/components/three/organism/form";
import { Array as Arr } from "effect";

/** The extent of a person's points along one axis. */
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

describe("people", () => {
  it("stands a person about 1.8 m tall on the ground, the shirt on the chest", () => {
    const body = [...leftBody(0.5), ...leftShirt(0.5)];
    const height = spanOf(body, 1);
    const shirt = spanOf(leftShirt(0.5), 1);

    expect(height.min).toBeGreaterThan(-0.005);
    expect(height.min).toBeLessThan(0.02);
    expect(height.max).toBeCloseTo(1.79, 1);
    expect(shirt.min).toBeGreaterThan(0.8);
    expect(shirt.max).toBeLessThan(1.52);
  });

  it("paints the shirt white so a crowd can tint it", () => {
    const colors = Arr.flatMap(leftShirt(0.5), (form) =>
      Arr.fromIterable(form.color)
    );

    expect(Arr.every(colors, (value) => value === 1)).toBe(true);
  });

  it("steps out with the left leg in one pose and the right in the other", () => {
    const [leftLeg] = leftBody(0.5);
    const [rightLeg] = rightBody(0.5);
    const leftReach = spanOf(leftLeg ? [leftLeg] : [], 0).max;
    const rightReach = spanOf(rightLeg ? [rightLeg] : [], 0).max;

    expect(leftReach).toBeGreaterThan(0.15);
    expect(rightReach).toBeLessThan(0.1);
    expect(rightShirt(0.5)).toHaveLength(3);
  });

  it("puts the mask on the front of the face", () => {
    const mask = maskForms(0.5);

    expect(spanOf(mask, 0).max).toBeGreaterThan(0.115);
    expect(spanOf(mask, 1).min).toBeGreaterThan(1.55);
    expect(spanOf(mask, 1).max).toBeLessThan(1.7);
  });
});
