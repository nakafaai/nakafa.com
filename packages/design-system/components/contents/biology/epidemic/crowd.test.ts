import { describe, expect, it } from "@effect/vitest";
import {
  shirtOf,
  spreadTo,
  startCrowd,
} from "@repo/design-system/components/contents/biology/epidemic/crowd";
import { immuneShare } from "@repo/design-system/components/contents/biology/epidemic/spread";
import { Array as Arr } from "effect";

/** No measures at all. */
const OPEN = { distancing: 0, masks: 0, vaccinated: 0, washing: 0 } as const;

/** How many of a crowd's flags are set. */
function countOf(flags: readonly boolean[]) {
  return Arr.length(Arr.filter(flags, Boolean));
}

describe("startCrowd", () => {
  it("starts one person out in the square infected and nobody immune", () => {
    const crowd = startCrowd(OPEN, 160);

    expect(crowd.walkers).toHaveLength(160);
    expect(countOf(crowd.infected)).toBe(1);
    expect(countOf(crowd.immune)).toBe(0);
    expect(countOf(crowd.recovered)).toBe(0);
    expect(crowd.order).toEqual([0]);
  });

  it("makes the vaccinated share immune and infects someone out and not immune", () => {
    const measures = { ...OPEN, distancing: 0.25, vaccinated: 0.5 };
    const crowd = startCrowd(measures, 160);
    const [seed = -1] = crowd.order;

    expect(countOf(crowd.immune)).toBe(Math.round(immuneShare(measures) * 160));
    expect(crowd.walkers[seed]?.home).toBe(false);
    expect(crowd.immune[seed]).toBe(false);
    expect(crowd.infected[seed]).toBe(true);
  });

  it("falls back to the first person when everyone stays home", () => {
    const crowd = startCrowd({ ...OPEN, distancing: 1 }, 20);

    expect(crowd.order).toEqual([0]);
    expect(crowd.infected[0]).toBe(true);
  });
});

describe("spreadTo", () => {
  it("infects the nearest people until the curves are met, and the first infected recover first", () => {
    const start = startCrowd(OPEN, 160);
    const sample = { day: 30, infected: 0.3, recovered: 0.2, susceptible: 0.5 };
    const crowd = spreadTo(start, sample, 160);

    expect(crowd.order).toHaveLength(80);
    expect(countOf(crowd.recovered)).toBe(32);
    expect(countOf(crowd.infected)).toBe(48);
    expect(crowd.recovered[0]).toBe(true);
    expect(crowd.infected[0]).toBe(false);
  });

  it("counts the immune among the recovered of the curves", () => {
    const measures = { ...OPEN, vaccinated: 0.5 };
    const start = startCrowd(measures, 160);
    const immune = countOf(start.immune);
    const crowd = spreadTo(
      start,
      {
        day: 5,
        infected: 0.05,
        recovered: immune / 160,
        susceptible: 0.95 - immune / 160,
      },
      160
    );

    expect(countOf(crowd.recovered)).toBe(0);
    expect(crowd.order).toHaveLength(8);
  });
});

describe("shirtOf", () => {
  it("shows an infection first, then recovery, then a vaccine", () => {
    const crowd = {
      immune: [true, true, true, false],
      infected: [true, false, false, false],
      order: [0],
      recovered: [true, true, false, false],
      walkers: [],
    };

    expect(Arr.map([0, 1, 2, 3], (index) => shirtOf(crowd, index))).toEqual([
      "infected",
      "recovered",
      "immune",
      "susceptible",
    ]);
  });
});
