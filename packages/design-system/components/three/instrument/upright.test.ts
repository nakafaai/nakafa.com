// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  SQUARE,
  squareInchMarks,
  squareInchNumerals,
  squareNumerals,
  squareScaleMarks,
} from "@repo/design-system/components/three/instrument/upright";
import { Option } from "effect";

describe("vertical height square scale", () => {
  it("places millimetre marks from 0 up to the full length with tiered lengths", () => {
    const marks = squareScaleMarks(130);
    expect(marks).toHaveLength(131);
    const zero = Option.getOrThrow(Option.fromUndefinedOr(marks[0]));
    const five = Option.getOrThrow(Option.fromUndefinedOr(marks[5]));
    const one = Option.getOrThrow(Option.fromUndefinedOr(marks[1]));
    const top = Option.getOrThrow(Option.fromUndefinedOr(marks[130]));

    expect(zero.position[1]).toBe(0);
    expect(top.position[1]).toBe(130);
    expect(zero.scale?.[0]).toBeGreaterThan(five.scale?.[0] ?? 0);
    expect(five.scale?.[0]).toBeGreaterThan(one.scale?.[0] ?? 0);
    expect(SQUARE.bladeWidth).toBeGreaterThan(zero.scale?.[0] ?? 0);
  });

  it("places horizontal numerals every 10 mm and lifts 0 cleanly above the bench", () => {
    const numerals = squareNumerals(130);
    expect(numerals).toHaveLength(14);
    const first = Option.getOrThrow(Option.fromUndefinedOr(numerals[0]));
    const fifth = Option.getOrThrow(Option.fromUndefinedOr(numerals[5]));
    const last = Option.getOrThrow(Option.fromUndefinedOr(numerals[13]));

    expect(first.text).toBe("0");
    expect(first.at[1]).toBeGreaterThan(0);
    expect(fifth.text).toBe("50");
    expect(fifth.at[1]).toBe(50);
    expect(last.text).toBe("130");
    expect(last.at[1]).toBe(130);
  });

  it("graduates the right edge in sixteenths of an inch, longest at each inch", () => {
    const marks = squareInchMarks(300);
    expect(marks).toHaveLength(Math.floor((300 / 25.4) * 16) + 1);
    const length = (index: number) =>
      Option.getOrThrow(Option.fromUndefinedOr(marks[index])).scale?.[0] ?? 0;
    const inch = Option.getOrThrow(Option.fromUndefinedOr(marks[16]));
    expect(inch.position[1]).toBeCloseTo(25.4, 9);
    expect(inch.position[0] + length(16) / 2).toBeCloseTo(SQUARE.bladeWidth, 9);
    expect(length(16)).toBeGreaterThan(length(8));
    expect(length(8)).toBeGreaterThan(length(4));
    expect(length(4)).toBeGreaterThan(length(2));
    expect(length(2)).toBeGreaterThan(length(1));
  });

  it("numbers every whole inch on the right edge and lifts 0 above the bench", () => {
    const numerals = squareInchNumerals(300);
    expect(numerals).toHaveLength(12);
    const first = Option.getOrThrow(Option.fromUndefinedOr(numerals[0]));
    const last = Option.getOrThrow(Option.fromUndefinedOr(numerals[11]));
    expect(first.text).toBe("0");
    expect(first.at[1]).toBeGreaterThan(0);
    expect(last.text).toBe("11");
    expect(last.at[1]).toBeCloseTo(279.4, 9);
  });
});
