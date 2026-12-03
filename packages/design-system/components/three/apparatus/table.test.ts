// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  DESK,
  deskLayout,
} from "@repo/design-system/components/three/apparatus/table";
import { Array as Arr } from "effect";

describe("the solid-oak classroom desk layout", () => {
  it("puts its top surface at y = 0 and rests its four feet squarely at -height", () => {
    const layout = deskLayout({ depth: 0.56, height: 0.72, width: 1.2 });
    expect(layout.topCenterY + DESK.thick / 2).toBeCloseTo(0, 9);
    expect(layout.footCenterY - DESK.foot / 2).toBeCloseTo(-0.72, 9);
    expect(layout.legCenterY + layout.legLength / 2).toBeCloseTo(
      -DESK.thick,
      9
    );
    expect(layout.legCenterY - layout.legLength / 2).toBeCloseTo(
      layout.footCenterY + DESK.foot / 2,
      9
    );
    expect(layout.legs).toHaveLength(4);
    expect(
      Arr.every(
        layout.legs,
        ([x, z]) => Math.abs(x) < 0.6 && Math.abs(z) < 0.28
      )
    ).toBe(true);
  });

  it("keeps positive leg and apron spans for very small dimensions", () => {
    const tiny = deskLayout({ depth: 0.05, height: 0.02, width: 0.05 });
    expect(tiny.legLength).toBeGreaterThan(0);
    expect(tiny.apronWidth).toBeGreaterThan(0);
    expect(tiny.apronDepth).toBeGreaterThan(0);
  });
});
