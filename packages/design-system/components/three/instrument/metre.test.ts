// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  STICK,
  stickSheet,
} from "@repo/design-system/components/three/instrument/metre";
import { Array as Arr, Option } from "effect";

const plain = (value: number, digits: number) => value.toFixed(digits);

describe("the hardwood metre rule", () => {
  const sheet = stickSheet(1, "#141619", plain);
  const lines = Arr.filter(sheet.marks, (mark) => mark.kind === "line");
  const texts = Arr.filter(sheet.marks, (mark) => mark.kind === "text");

  it("prints one mark for every centimetre across the full metre", () => {
    expect(sheet.width).toBe(1);
    expect(sheet.height).toBe(STICK.wide);
    expect(lines).toHaveLength(101);
    expect(lines[0]?.from[0]).toBeCloseTo(-0.5, 9);
    expect(Option.getOrThrow(Arr.last(lines)).from[0]).toBeCloseTo(0.5, 9);
  });

  it("numbers every interior ten centimetres without colliding with brass end caps", () => {
    expect(texts).toHaveLength(10);
    expect(texts[0]?.text).toBe("10");
    expect(texts[8]?.text).toBe("90");
    expect(Option.getOrThrow(Arr.last(texts)).text).toBe("cm");
  });
});
