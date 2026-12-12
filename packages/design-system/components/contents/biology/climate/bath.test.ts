import { describe, expect, it } from "@effect/vitest";
import {
  fillOf,
  flowOf,
  insideAt,
  MARK,
  SHELL,
  streamOf,
  surfaceOf,
  WALL,
} from "@repo/design-system/components/contents/biology/climate/bath";
import {
  BUDGET,
  pathwayOf,
} from "@repo/design-system/components/contents/biology/climate/budget";

describe("the bath's water", () => {
  it("stands empty at 250 ppm and at the lip at 600 ppm, never beyond", () => {
    expect(fillOf(250)).toBe(0);
    expect(fillOf(600)).toBe(1);
    expect(fillOf(900)).toBe(1);
    expect(fillOf(100)).toBe(0);
    expect(surfaceOf(600)).toBeCloseTo(SHELL[5][1] - WALL);
    expect(surfaceOf(425)).toBeGreaterThan(surfaceOf(280));
  });

  it("marks the level before industry low in the tub", () => {
    expect(MARK).toBeCloseTo(surfaceOf(BUDGET.preindustrial));
    expect(MARK).toBeLessThan(surfaceOf(BUDGET.start));
  });
});

describe("insideAt", () => {
  it("is nothing under the floor and a wall in from the outside above the curve", () => {
    expect(insideAt(0.1)).toBe(0);
    expect(insideAt(0.5)).toBeCloseTo(SHELL[5][0] - WALL);
    expect(insideAt(0.7)).toBeCloseTo(SHELL[5][0] - WALL);
  });

  it("lies farther in where the wall slopes toward the floor", () => {
    expect(insideAt(0.2)).toBeLessThan(insideAt(0.5));
    expect(insideAt(0.2)).toBeGreaterThan(0.2);
  });
});

describe("streams and flows", () => {
  it("runs a stream as wide as its flow, with a trickle at the least", () => {
    expect(streamOf(10)).toBeCloseTo(2 * streamOf(5));
    expect(streamOf(0)).toBeGreaterThan(0);
  });

  it("reads a pathway's year, emissions being what the air gained plus the sinks", () => {
    const pathway = pathwayOf({ cut: 0, forest: 0 }, 2100);
    const start = flowOf(pathway, BUDGET.startYear);
    const end = flowOf(pathway, 2150);

    expect(start.level).toBeCloseTo(BUDGET.start);
    expect(start.taken).toBeCloseTo(BUDGET.sinks);
    expect(start.emitted).toBeCloseTo(BUDGET.fossil + BUDGET.land);
    expect(end.level).toBeGreaterThan(start.level);
    expect(flowOf([], 2050).level).toBe(BUDGET.start);
    expect(flowOf([], 2050).emitted).toBeCloseTo(BUDGET.sinks);
  });
});
