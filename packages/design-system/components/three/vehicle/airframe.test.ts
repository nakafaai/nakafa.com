import { describe, expect, it } from "@effect/vitest";
import {
  AIRLINER,
  aerofoilGeometry,
  aerofoilPoint,
  frameAt,
  fuselageGeometry,
  fuselagePoint,
} from "@repo/design-system/components/three/vehicle/airframe";

const WING = {
  camber: 0.02,
  dihedral: 5,
  root: 6,
  span: 17,
  sweep: 25,
  thickness: 0.13,
  tip: 1.5,
} as const;

describe("frameAt", () => {
  it("keeps the full round cabin amidships", () => {
    expect(frameAt(0.5)).toEqual({ axis: 0, radius: AIRLINER.radius });
  });

  it("narrows the tail cone and sweeps its axis up", () => {
    const tail = frameAt(0);
    expect(tail.radius).toBeLessThan(AIRLINER.radius * 0.2);
    expect(tail.axis).toBeGreaterThan(AIRLINER.radius * 0.5);
  });

  it("rounds the nose off to a point a little below the axis", () => {
    const nose = frameAt(1);
    expect(nose.radius).toBeCloseTo(0, 6);
    expect(nose.axis).toBeLessThan(0);
  });
});

describe("fuselagePoint", () => {
  it("reaches from tail to nose along x, crown up", () => {
    expect(fuselagePoint(0, 0)[0]).toBeCloseTo(-AIRLINER.length / 2, 6);
    expect(fuselagePoint(1, 0)[0]).toBeCloseTo(AIRLINER.length / 2, 6);
    expect(fuselagePoint(0.5, 0)[1]).toBeCloseTo(AIRLINER.radius, 6);
    expect(fuselagePoint(0.5, 0.25)[2]).toBeCloseTo(AIRLINER.radius, 6);
  });
});

describe("aerofoilPoint", () => {
  it("puts the root's leading edge a quarter chord ahead of the origin", () => {
    const [x, y, z] = aerofoilPoint(WING, 0, 0.5);
    expect(x).toBeCloseTo(1.5, 6);
    expect(y).toBeCloseTo(0, 6);
    expect(z).toBe(0);
  });

  it("sweeps the tip back, lifts it by the dihedral and closes it", () => {
    const [x, y, z] = aerofoilPoint(WING, 1, 0.75);
    expect(z).toBe(17);
    expect(x).toBeLessThan(-7);
    expect(y).toBeGreaterThan(1.4);
    expect(aerofoilPoint(WING, 1, 0.25)[1]).toBeCloseTo(y, 1);
  });

  it("is thicker over the upper face than under it at mid chord", () => {
    expect(aerofoilPoint(WING, 0, 0.75)[1]).toBeGreaterThan(0.3);
    expect(aerofoilPoint(WING, 0, 0.25)[1]).toBeLessThan(-0.2);
  });
});

describe("geometries", () => {
  it("lofts the fuselage and both wings over the same sections", () => {
    const body = fuselageGeometry();
    const right = aerofoilGeometry(WING, 1);
    const left = aerofoilGeometry(WING, -1);
    expect(body.getAttribute("position").count).toBe(65 * 41);
    expect(right.getAttribute("position").count).toBe(25 * 41);
    expect(left.getAttribute("position").getZ(24 * 41)).toBeLessThan(0);
    expect(right.getAttribute("position").getZ(24 * 41)).toBeGreaterThan(0);
  });
});
