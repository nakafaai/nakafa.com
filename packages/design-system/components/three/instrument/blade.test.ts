// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  TAPE,
  tapeMarks,
  tapeNumerals,
  tapeSpan,
} from "@repo/design-system/components/three/instrument/blade";
import { Array as Arr, Option } from "effect";

describe("the yellow steel tape measure", () => {
  it("places one mark at every whole centimetre with longer 5 and 10 cm ticks", () => {
    const marks = tapeMarks(34);
    expect(marks).toHaveLength(35);
    expect(marks[0]?.position[0]).toBe(0);
    expect(marks[31]?.position[0]).toBe(310);
    expect(marks[10]?.scale?.[1]).toBe(8.5);
    expect(marks[5]?.scale?.[1]).toBe(6.2);
    expect(marks[3]?.scale?.[1]).toBe(4.4);
  });

  it("numbers every centimetre mark and flags multiples of five as major", () => {
    const numerals = tapeNumerals(34);
    expect(numerals).toHaveLength(35);
    expect(numerals[0]).toEqual({
      at: [0, -12.6, TAPE.thick + 0.02],
      major: true,
      text: "0",
    });
    expect(numerals[31]).toEqual({
      at: [310, -12.6, TAPE.thick + 0.02],
      major: false,
      text: "31",
    });
    expect(Option.getOrThrow(Arr.last(numerals)).text).toBe("34");
  });

  it("joins the blade cleanly into its coiled housing past the last mark", () => {
    const span = tapeSpan(34);
    expect(span.bladeLength).toBe(340 + TAPE.tail);
    expect(span.bladeCenter).toBe(span.bladeLength / 2);
    expect(span.caseCenter).toBeGreaterThan(340);
    expect(span.end).toBeGreaterThan(span.caseCenter);
  });
});
