// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  boilOf,
  boreAt,
  FLOOR,
  levelOf,
  RIM,
  SLEEVE,
  WALL,
  waterOf,
} from "@repo/design-system/components/three/apparatus/jug";

describe("a glass jug kettle", () => {
  it("is as wide inside as its glass less its wall, and narrows toward the rim", () => {
    expect(boreAt(0.06)).toBeCloseTo(SLEEVE[1][0] - WALL, 10);
    expect(boreAt(0.2)).toBeLessThan(boreAt(0.1));
    expect(boreAt(RIM + 0.1)).toBeCloseTo(SLEEVE[4][0] - WALL, 10);
  });

  it("holds a litre of water about ten centimetres deep, half its height", () => {
    const depth = levelOf(1) - FLOOR;
    expect(depth).toBeGreaterThan(0.09);
    expect(depth).toBeLessThan(0.105);
  });

  it("holds its 1.7 L below the rim", () => {
    expect(levelOf(1.7)).toBeLessThan(RIM - 0.02);
    expect(levelOf(1.7) - FLOOR).toBeGreaterThan((RIM - FLOOR) * 0.8);
  });

  it("fills higher with more water, and never past its rim", () => {
    expect(levelOf(1.5)).toBeGreaterThan(levelOf(1));
    expect(levelOf(1)).toBeGreaterThan(levelOf(0.5));
    expect(levelOf(1.5)).toBeLessThan(RIM);
  });

  it("gives its water a body from the plate to the surface", () => {
    const water = waterOf(0.5);
    expect(water[0]).toEqual([0, FLOOR]);
    expect(water[3][1]).toBeCloseTo(levelOf(0.5), 10);
    expect(water[2][0]).toBeLessThan(boreAt(levelOf(0.5)));
  });

  it("bubbles as the square of how near it is to its boil", () => {
    expect(boilOf(-1)).toBe(0);
    expect(boilOf(0.5)).toBe(0.25);
    expect(boilOf(2)).toBe(1);
  });
});
