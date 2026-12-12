import { describe, expect, it } from "@effect/vitest";
import {
  driftAt,
  driftShown,
} from "@repo/design-system/components/three/energy/drift";

describe("driftAt", () => {
  it("carries a wisp along with the wind inside the square", () => {
    expect(driftAt(2, 3, 10)).toBe(5);
  });

  it("brings a wisp that leaves one side back in on the other", () => {
    expect(driftAt(8, 5, 10)).toBe(-7);
    expect(driftAt(-8, -5, 10)).toBe(7);
  });
});

describe("driftShown", () => {
  it("shows a wisp whole well inside the square", () => {
    expect(driftShown(0, 0, 10, 2)).toBe(1);
  });

  it("thins a wisp toward the nearest edge and hides it there", () => {
    expect(driftShown(9, 0, 10, 2)).toBe(0.5);
    expect(driftShown(0, -10, 10, 2)).toBe(0);
  });
});
