// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BAG_AT,
  BAG_LEAST,
  bagOutline,
  bagRadius,
  CYLINDER,
  CYLINDER_OUTLINE,
  DISH,
  DUCT,
  DUCT_PATH,
  FUEL_FLOOR,
  GAS_HOSE,
  HOOD,
  HOOD_OUTLINE,
  neckOf,
  POST_RADIUS,
  POSTS,
} from "@repo/design-system/components/three/energy/hood";
import { Array as Arr, Option } from "effect";

/** The bag that holds the carbon dioxide of 1 kg of diesel, the most the lab burns. */
const FULLEST = bagRadius(1.76);

describe("a rig that catches what a fire gives off", () => {
  it("holds a volume in a round bag of the matching radius", () => {
    const radius = bagRadius(1.5);
    expect((4 / 3) * Math.PI * radius ** 3).toBeCloseTo(1.5, 10);
    expect(bagRadius(-1)).toBe(0);
  });

  it("rests the bag on the floor and closes it at a neck on its top", () => {
    const outline = bagOutline();
    expect(outline[0]).toEqual([0, 0]);
    const widest = Arr.reduce(outline, 0, (most, [radius]) =>
      Math.max(most, radius)
    );
    expect(widest).toBeCloseTo(1, 2);
    const mouth = Option.getOrThrow(Arr.last(outline));
    expect(mouth[1]).toBeCloseTo(neckOf(1), 10);
    const lip = Option.getOrThrow(Arr.get(outline, outline.length - 2));
    expect(lip[1]).toBeCloseTo(mouth[1], 10);
  });

  it("keeps the fullest bag under the duct and clear of the hood", () => {
    expect(neckOf(FULLEST)).toBeLessThan(DUCT.drop);
    const height = HOOD.under - FULLEST;
    const reach = Math.sqrt(FULLEST * FULLEST - height * height);
    expect(BAG_AT - reach).toBeGreaterThan(DISH.at + HOOD.mouth);
    expect(BAG_LEAST * FULLEST).toBeGreaterThan(0);
  });

  it("hangs the hood over the dish and runs the duct from its neck to over the bag", () => {
    expect(HOOD.mouth).toBeGreaterThan(DISH.radius);
    expect(HOOD.under).toBeGreaterThan(DISH.rim);
    expect(HOOD_OUTLINE[2][1]).toBe(HOOD.top);
    expect(DUCT_PATH.points[0][1]).toBeLessThan(HOOD.top);
    expect(DUCT_PATH.points[3][0]).toBe(BAG_AT);
    expect(FUEL_FLOOR).toBeLessThan(DISH.rim);
  });

  it("rests each post's arm on the duct's top", () => {
    for (const post of POSTS) {
      const arm = post.points[2];
      expect(arm[1] - POST_RADIUS).toBeCloseTo(DUCT.across + DUCT.radius, 10);
      expect(arm[2]).toBe(0);
      expect(post.points[0][2]).toBeLessThan(0);
    }
  });

  it("feeds the burner from a cylinder that stands clear of the dish", () => {
    expect(-CYLINDER.at[2] - CYLINDER.radius).toBeGreaterThan(DISH.radius);
    const [, valve] = Option.getOrThrow(Arr.last(CYLINDER_OUTLINE));
    expect(GAS_HOSE.points[0][1]).toBe(valve);
    expect(GAS_HOSE.points[2][1]).toBeGreaterThan(DISH.rim);
    expect(GAS_HOSE.points[4][1]).toBeGreaterThan(FUEL_FLOOR);
  });
});
