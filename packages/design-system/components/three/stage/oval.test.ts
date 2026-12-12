import { describe, expect, it } from "@effect/vitest";
import { ovalPath } from "@repo/design-system/components/three/stage/oval";

describe("ovalPath", () => {
  it("rounds both ends of the straights with bends of the radius", () => {
    const path = ovalPath(80, 30, 4);
    expect(path).toHaveLength(10);
    expect(path[0]?.[0]).toBeCloseTo(40);
    expect(path[0]?.[1]).toBeCloseTo(-30);
    expect(path[2]?.[0]).toBeCloseTo(70);
    expect(path[2]?.[1]).toBeCloseTo(0);
    expect(path[7]?.[0]).toBeCloseTo(-70);
    expect(path[9]?.[1]).toBeCloseTo(-30);
  });

  it("runs the way a circle path does: from the right end toward +z", () => {
    const [, , middle, next] = ovalPath(80, 30, 4);
    expect((next?.[1] ?? 0) > (middle?.[1] ?? 0)).toBe(true);
  });
});
