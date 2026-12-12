import { describe, expect, it } from "@effect/vitest";
import {
  areaLabels,
  brakingAt,
  driveAt,
  driveDuration,
  graphRows,
  postsAlong,
  roadSpan,
  staggerLabels,
} from "@repo/design-system/components/contents/physics/measure/area/drive";
import { Array as Arr } from "effect";

/** The drive of the speed-time lesson: from one red light to the next. */
const LIGHTS = {
  start: 0,
  stretches: [
    { duration: 8, end: 12 },
    { duration: 20, end: 12 },
    { duration: 10, end: 20 },
    { duration: 10, end: 0 },
  ],
};

/** The drive of the SPM answer: it ends reversing. */
const REVERSE = {
  start: 0,
  stretches: [
    { duration: 4, end: 12 },
    { duration: 6, end: 12 },
    { duration: 3, end: 0 },
    { duration: 2, end: -6 },
  ],
};

describe("driveDuration", () => {
  it("adds every stretch's duration", () => {
    expect(driveDuration(LIGHTS)).toBe(48);
    expect(driveDuration(REVERSE)).toBe(15);
  });
});

describe("driveAt", () => {
  it("reads the place and the velocity inside a stretch", () => {
    expect(driveAt(LIGHTS, 4)).toEqual({ travelled: 12, velocity: 6 });
    expect(driveAt(LIGHTS, 18)).toEqual({ travelled: 168, velocity: 12 });
  });

  it("reaches the whole displacement at the end and keeps it after", () => {
    expect(driveAt(LIGHTS, 48)).toEqual({ travelled: 548, velocity: 0 });
    expect(driveAt(REVERSE, 99)).toEqual({ travelled: 108, velocity: -6 });
  });

  it("stands at the start before the drive", () => {
    expect(driveAt(LIGHTS, -3)).toEqual({ travelled: 0, velocity: 0 });
  });

  it("writes into the moment it is given", () => {
    const into = { travelled: 0, velocity: 0 };
    expect(driveAt(REVERSE, 14, into)).toBe(into);
    expect(into.travelled).toBeCloseTo(112.5);
    expect(into.velocity).toBe(-3);
  });
});

describe("brakingAt", () => {
  it("brakes only while the speed falls", () => {
    expect(brakingAt(LIGHTS, 4)).toBe(false);
    expect(brakingAt(LIGHTS, 20)).toBe(false);
    expect(brakingAt(LIGHTS, 43)).toBe(true);
    expect(brakingAt(REVERSE, 11.5)).toBe(true);
  });

  it("does not brake while it speeds up backward or after the drive", () => {
    expect(brakingAt(REVERSE, 14)).toBe(false);
    expect(brakingAt(LIGHTS, 60)).toBe(false);
  });
});

describe("graphRows", () => {
  it("draws every corner of a finished drive, backward below the axis", () => {
    expect(graphRows(REVERSE, 15)).toEqual([
      { backward: 0, forward: 0, time: 0 },
      { backward: null, forward: 12, time: 4 },
      { backward: null, forward: 12, time: 10 },
      { backward: 0, forward: 0, time: 13 },
      { backward: -6, forward: null, time: 15 },
    ]);
  });

  it("stops at the moment the drive has reached", () => {
    expect(graphRows(REVERSE, 7)).toEqual([
      { backward: 0, forward: 0, time: 0 },
      { backward: null, forward: 12, time: 4 },
      { backward: null, forward: 12, time: 7 },
    ]);
    expect(graphRows(REVERSE, 40)).toHaveLength(5);
  });

  it("adds the moment a stretch crosses the time axis", () => {
    expect(
      graphRows({ start: 6, stretches: [{ duration: 4, end: -2 }] }, 4)
    ).toEqual([
      { backward: null, forward: 6, time: 0 },
      { backward: 0, forward: 0, time: 3 },
      { backward: -2, forward: null, time: 4 },
    ]);
  });
});

/** A number rounded to three places, to read in a test. */
function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

/** A label's place, rounded to read in a test. */
function placeOf(label: { readonly time: number; readonly velocity: number }) {
  return [round(label.time), round(label.velocity)];
}

describe("areaLabels", () => {
  it("stands each label at the balance point of its region", () => {
    const labels = areaLabels(LIGHTS, [48, 240, 160, 100]);
    expect(Arr.map(labels, (label) => label.area)).toEqual([48, 240, 160, 100]);
    expect(Arr.map(labels, (label) => label.ends)).toEqual([8, 28, 38, 48]);
    expect(Arr.map(labels, placeOf)).toEqual([
      [5.333, 4],
      [18, 6],
      [33.417, 8.167],
      [41.333, 6.667],
    ]);
    expect(Arr.map(labels, (label) => round(label.height))).toEqual([
      8, 12, 16.333, 13.333,
    ]);
  });

  it("labels a crossing stretch on the side its area counts", () => {
    const [forward] = areaLabels(
      { start: 6, stretches: [{ duration: 4, end: -2 }] },
      [8]
    );
    const [backward] = areaLabels(
      { start: 6, stretches: [{ duration: 4, end: -10 }] },
      [-8]
    );
    expect(placeOf(forward ?? { time: 0, velocity: 0 })).toEqual([1, 2]);
    expect(placeOf(backward ?? { time: 0, velocity: 0 })).toEqual([
      3.167, -3.333,
    ]);
  });

  it("stands the label of a stretch at rest on the axis, and reads a missing area as none", () => {
    const [still] = areaLabels(
      { start: 0, stretches: [{ duration: 2, end: 0 }] },
      []
    );
    expect(still).toEqual({
      area: 0,
      ends: 2,
      height: 0,
      time: 1,
      velocity: 0,
    });
  });
});

describe("staggerLabels", () => {
  const labels = areaLabels(LIGHTS, [48, 240, 160, 100]);
  const heights = (gap: number) =>
    Arr.map(staggerLabels(labels, gap), (label) => round(label.velocity));

  it("keeps every label at its balance point when each has room", () => {
    expect(staggerLabels(labels, 5)).toEqual(labels);
  });

  it("stands a crowded pair high and low in their regions", () => {
    expect(heights(10)).toEqual([4, 6, 11.433, 4]);
  });

  it("alternates a whole crowded run, starting high", () => {
    expect(heights(20)).toEqual([5.6, 3.6, 11.433, 4]);
  });
});

describe("roadSpan", () => {
  it("reaches the farthest place even when the car turns back", () => {
    expect(roadSpan(REVERSE)).toEqual({ farthest: 114, nearest: 0 });
  });

  it("reaches behind the start when the car first drives backward", () => {
    expect(
      roadSpan({
        start: -4,
        stretches: [
          { duration: 2, end: 0 },
          { duration: 4, end: 8 },
        ],
      })
    ).toEqual({ farthest: 12, nearest: -4 });
  });
});

describe("postsAlong", () => {
  it("puts a post behind the start and past the farthest place", () => {
    expect(postsAlong(0, 114, 20)).toEqual([
      -20, 0, 20, 40, 60, 80, 100, 120, 140,
    ]);
    expect(postsAlong(-4, 12, 50)).toEqual([-100, -50, 0, 50, 100]);
  });
});
