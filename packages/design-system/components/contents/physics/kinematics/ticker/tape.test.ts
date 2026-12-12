import { describe, expect, it } from "@effect/vitest";
import {
  dotDistance,
  LONGEST_STRIP,
  STRIP_SECONDS,
  stripAcceleration,
  TAPE_MOTIONS,
  tapeDots,
  tapePosition,
  tapeStrips,
  tapeTicks,
} from "@repo/design-system/components/contents/physics/kinematics/ticker/tape";
import { Array as Arr, Option } from "effect";

describe("tape motions", () => {
  it("cover the same 0.48 m in 0.8 s, so only the spacing differs", () => {
    for (const motion of ["uniform", "speeding", "slowing"] as const) {
      expect(tapePosition(motion, TAPE_MOTIONS[motion].duration)).toBeCloseTo(
        0.48
      );
    }
  });

  it("never reverse before the run ends", () => {
    const { acceleration, duration, initialVelocity } = TAPE_MOTIONS.slowing;
    expect(initialVelocity + acceleration * duration).toBeGreaterThan(0);
  });
});

describe("tapeTicks", () => {
  it("strikes 50 times a second, from the start to the end", () => {
    const ticks = tapeTicks("uniform");
    expect(ticks).toHaveLength(41);
    expect(Option.getOrThrow(Arr.get(ticks, 1))).toBeCloseTo(0.02);
    expect(Option.getOrThrow(Arr.last(ticks))).toBeCloseTo(0.8);
  });
});

describe("tapeStrips", () => {
  it("cuts equal strips for uniform motion", () => {
    const strips = tapeStrips("uniform");
    expect(strips).toHaveLength(8);
    for (const strip of strips) {
      expect(strip).toBeCloseTo(0.06);
    }
  });

  it("grows each strip by a·t² when speeding up", () => {
    const strips = tapeStrips("speeding");
    expect(Option.getOrThrow(Arr.head(strips))).toBeCloseTo(0.025);
    expect(Option.getOrThrow(Arr.get(strips, 1))).toBeCloseTo(0.035);
    expect(Option.getOrThrow(Arr.last(strips))).toBeCloseTo(0.095);
  });

  it("shrinks each strip when slowing down", () => {
    const strips = tapeStrips("slowing");
    expect(Option.getOrThrow(Arr.head(strips))).toBeCloseTo(0.095);
    expect(Option.getOrThrow(Arr.last(strips))).toBeCloseTo(0.025);
  });
});

describe("stripAcceleration", () => {
  it("reads the acceleration back from the strips", () => {
    expect(stripAcceleration(tapeStrips("speeding"))).toBeCloseTo(1);
    expect(stripAcceleration(tapeStrips("slowing"))).toBeCloseTo(-1);
    expect(stripAcceleration(tapeStrips("uniform"))).toBe(0);
  });

  it("reads no acceleration from one strip or none", () => {
    expect(stripAcceleration([0.05])).toBe(0);
    expect(stripAcceleration([])).toBe(0);
  });

  it("uses a tenth of a second per strip", () => {
    expect(STRIP_SECONDS).toBeCloseTo(0.1);
  });
});

describe("tapeDots", () => {
  it("prints the first dot at the start and one every fiftieth of a second", () => {
    expect(tapeDots("uniform", 0)).toBe(1);
    expect(tapeDots("uniform", 0.1)).toBe(6);
    expect(tapeDots("uniform", -1)).toBe(1);
  });

  it("stops at the last tick of the run", () => {
    expect(tapeDots("speeding", 5)).toBe(41);
  });
});

describe("dotDistance", () => {
  it("carries the first dot as far as the trolley has moved", () => {
    expect(dotDistance("uniform", 0, 0.8)).toBeCloseTo(0.48);
    expect(dotDistance("uniform", 40, 0.8)).toBeCloseTo(0);
  });
});

describe("LONGEST_STRIP", () => {
  it("is the last strip of the trolley speeding up, 9.5 cm", () => {
    expect(LONGEST_STRIP).toBeCloseTo(0.095);
  });
});
