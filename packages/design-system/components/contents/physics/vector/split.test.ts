import { describe, expect, it } from "@effect/vitest";
import { splitLabels } from "@repo/design-system/components/contents/physics/vector/split";

describe("splitLabels", () => {
  it("sets the labels of a vector toward the north-east clear of its triangle", () => {
    const labels = splitLabels(8, 6, 2, 1);
    expect(labels.east).toEqual({ east: 4, north: -2, shown: true });
    expect(labels.north).toEqual({ east: 10, north: 3, shown: true });
    expect(labels.whole.east).toBeCloseTo(8 * 0.62 - 6 * 0.2, 10);
    expect(labels.whole.north).toBeCloseTo(6 * 0.62 + 8 * 0.2, 10);
  });

  it("turns every label to the other side for a vector toward the south-west", () => {
    const labels = splitLabels(-8, -6, 2, 1);
    expect(labels.east).toEqual({ east: -4, north: 2, shown: true });
    expect(labels.north).toEqual({ east: -10, north: -3, shown: true });
    expect(labels.whole.east).toBeCloseTo(-8 * 0.62 + 6 * 0.2, 10);
    expect(labels.whole.north).toBeCloseTo(-6 * 0.62 - 8 * 0.2, 10);
  });

  it("keeps the vector's label off the corner of a vector toward the north-west", () => {
    const labels = splitLabels(-8, 6, 2, 1);
    expect(labels.whole.east).toBeCloseTo(-8 * 0.62 + 6 * 0.2, 10);
    expect(labels.whole.north).toBeCloseTo(6 * 0.62 + 8 * 0.2, 10);
  });

  it("hides the label of a part too short to draw, and of the zero vector", () => {
    const labels = splitLabels(5, 0.2, 2, 1);
    expect(labels.north.shown).toBe(false);
    expect(splitLabels(0, 0, 2, 1).whole).toEqual({ east: 0, north: 0 });
  });
});
