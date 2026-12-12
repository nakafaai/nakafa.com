import { describe, expect, it } from "@effect/vitest";
import {
  BUNDS,
  groundAt,
  owlHeading,
  owlX,
  owlY,
  owlZ,
  PADDY,
  ratHeading,
  ratX,
  ratZ,
  riceLeaves,
} from "@repo/design-system/components/contents/biology/ecosystem/roam";
import { Array as Arr } from "effect";

const WIDTH = PADDY.plot * PADDY.plots;

describe("the paddy", () => {
  it("runs a bund between each pair of plots", () => {
    expect(BUNDS).toEqual([-1.5, 1.5]);
  });

  it("plants every rice hill inside the field and clear of the bunds", () => {
    const leaves = riceLeaves();
    const xs = Arr.filter(leaves, (_, index) => index % 11 === 0);
    const zs = Arr.filter(leaves, (_, index) => index % 11 === 2);

    expect(leaves.length % 11).toBe(0);
    expect(Arr.every(xs, (x) => Math.abs(x) < WIDTH / 2)).toBe(true);
    expect(Arr.every(zs, (z) => Math.abs(z) < PADDY.deep / 2)).toBe(true);
    expect(
      Arr.every(xs, (x) => Arr.every(BUNDS, (bund) => Math.abs(x - bund) > 0.1))
    ).toBe(true);
  });
});

describe("groundAt", () => {
  it("stands on a bund's crest, part way up its flank, and on the floor beside it", () => {
    const [bund = 0] = BUNDS;

    expect(groundAt(bund)).toBeCloseTo(0.16, 5);
    expect(groundAt(bund + 0.1)).toBeGreaterThan(0.1);
    expect(groundAt(bund + 0.1)).toBeLessThan(0.16);
    expect(groundAt(bund - 0.3)).toBe(0);
  });
});

describe("the animals", () => {
  it("keeps every rat in the field and faces it the way it runs", () => {
    const year = 3.7;
    const rat = 12;
    const step = 1e-4;
    const dx = ratX(rat, year + step) - ratX(rat, year);
    const dz = ratZ(rat, year + step) - ratZ(rat, year);
    const heading = ratHeading(rat, year);

    for (const each of Arr.range(0, 199)) {
      expect(Math.abs(ratX(each, year))).toBeLessThan(WIDTH / 2);
      expect(Math.abs(ratZ(each, year))).toBeLessThan(PADDY.deep / 2);
    }
    expect(Math.cos(heading) * dx - Math.sin(heading) * dz).toBeGreaterThan(0);
  });

  it("keeps every owl over the field, above the rice, facing the way it glides", () => {
    const year = 8.2;
    const owl = 5;
    const step = 1e-4;
    const dx = owlX(owl, year + step) - owlX(owl, year);
    const dz = owlZ(owl, year + step) - owlZ(owl, year);
    const heading = owlHeading(owl, year);

    for (const each of Arr.range(0, 59)) {
      expect(Math.abs(owlX(each, year))).toBeLessThan(WIDTH / 2);
      expect(Math.abs(owlZ(each, year))).toBeLessThan(PADDY.deep / 2);
      expect(owlY(each)).toBeGreaterThan(1.2);
    }
    expect(Math.cos(heading) * dx - Math.sin(heading) * dz).toBeGreaterThan(0);
  });
});
