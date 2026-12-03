// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  CYLINDER,
  cylinderArea,
  cylinderGlass,
  cylinderLevel,
  cylinderLiquid,
  cylinderScale,
} from "@repo/design-system/components/three/apparatus/graduate";
import { Array as Arr, Option } from "effect";

const plain = (value: number, digits: number) => value.toFixed(digits);
const spec = { capacity: 100, radius: 0.015 } as const;

describe("the graduated measuring cylinder", () => {
  it("builds borosilicate geometry resting on y = 0 with a flared foot", () => {
    const glass = cylinderGlass(spec);
    expect(glass.outline[0]).toEqual([0, 0]);
    expect(glass.foot).toBeGreaterThan(glass.outer);
    expect(glass.scaleHeight).toBeCloseTo(100e-6 / cylinderArea(0.015), 9);
    expect(glass.height).toBeCloseTo(
      CYLINDER.base + glass.scaleHeight + CYLINDER.headroom,
      9
    );
  });

  it("maps millilitres to exact meniscus height and clamps out-of-range volumes", () => {
    expect(cylinderLevel(spec, 0)).toBe(CYLINDER.base);
    expect(cylinderLevel(spec, -10)).toBe(CYLINDER.base);
    expect(cylinderLevel(spec, 42) - CYLINDER.base).toBeCloseTo(0.059_42, 4);
    expect(cylinderLevel(spec, 140)).toBeCloseTo(cylinderLevel(spec, 100), 9);
  });

  it("shapes a concave liquid meniscus climbing the wall and flat on the axis", () => {
    const liquid = cylinderLiquid(spec, 42);
    const level = cylinderLevel(spec, 42);
    expect(liquid[0]).toEqual([0, CYLINDER.base]);
    expect(liquid[2]?.[1]).toBeCloseTo(level + CYLINDER.meniscusRise, 9);
    expect(Option.getOrThrow(Arr.last(liquid))).toEqual([0, level]);
  });

  it("fires 1 mL, 5 mL and 10 mL graduations aligned to exact volume heights", () => {
    const scale = cylinderScale(spec, "#2f5fb4", plain);
    const lines = Arr.filter(scale.sheet.marks, (mark) => mark.kind === "line");
    const texts = Arr.filter(scale.sheet.marks, (mark) => mark.kind === "text");
    expect(lines).toHaveLength(101);
    expect(texts).toHaveLength(11);
    expect(texts[0]?.text).toBe("10");
    expect(texts[9]?.text).toBe("100");
    expect(Option.getOrThrow(Arr.last(texts)).text).toBe("100 mL");
    expect((lines[42]?.from[1] ?? 0) + scale.middle).toBeCloseTo(
      cylinderLevel(spec, 42),
      9
    );
    const tick10 = (lines[10]?.to[0] ?? 0) - (lines[10]?.from[0] ?? 0);
    const tick5 = (lines[5]?.to[0] ?? 0) - (lines[5]?.from[0] ?? 0);
    const tick1 = (lines[1]?.to[0] ?? 0) - (lines[1]?.from[0] ?? 0);
    expect(tick10).toBeGreaterThan(tick5);
    expect(tick5).toBeGreaterThan(tick1);
  });
});
