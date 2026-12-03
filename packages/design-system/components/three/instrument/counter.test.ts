// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  TIMER_MAX_SECONDS,
  TIMER_PLACES,
  timerFigure,
} from "@repo/design-system/components/three/instrument/counter";
import { Array as Arr } from "effect";

describe("millisecond bench timer readout", () => {
  it("extracts ones, tenths, hundredths, and thousandths cleanly", () => {
    const digits = (seconds: number) =>
      Arr.makeBy(TIMER_PLACES, (place) => timerFigure(seconds, place));

    expect(digits(0)).toEqual([0, 0, 0, 0]);
    expect(digits(1.25)).toEqual([1, 2, 5, 0]);
    expect(digits(2.499)).toEqual([2, 4, 9, 9]);
  });

  it("clamps negative and overflow readings to display limits", () => {
    expect(timerFigure(-0.5, 0)).toBe(0);
    expect(timerFigure(-0.5, 3)).toBe(0);
    expect(timerFigure(TIMER_MAX_SECONDS + 5, 0)).toBe(9);
    expect(timerFigure(TIMER_MAX_SECONDS + 5, 3)).toBe(9);
  });
});
