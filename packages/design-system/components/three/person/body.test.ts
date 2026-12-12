import { describe, expect, it } from "@effect/vitest";
import {
  armOf,
  BODY,
  JOINTS,
  legOf,
} from "@repo/design-system/components/three/person/body";
import { Array as Arr, Option } from "effect";

/** The highest point of one turned part of the body, in metres above the soles. */
const topOf = (key: string) =>
  Option.match(
    Arr.findFirst(BODY, (part) => part.key === key),
    {
      onNone: () => 0,
      onSome: (part) =>
        Math.max(...Arr.map(part.outline, ([, height]) => height)),
    }
  );

describe("a student's body", () => {
  it("hangs each leg from its hip and each arm from its shoulder", () => {
    for (const side of [1, -1]) {
      expect(
        Arr.head(legOf(side)).pipe(Option.map((limb) => limb.from))
      ).toEqual(Option.some(JOINTS.hip(side)));
      expect(
        Arr.head(armOf(side)).pipe(Option.map((limb) => limb.from))
      ).toEqual(Option.some(JOINTS.shoulder(side)));
    }
  });

  it("mirrors the left side onto the right", () => {
    for (const limbs of [legOf, armOf]) {
      expect(Arr.map(limbs(-1), (limb) => limb.to)).toEqual(
        Arr.map(limbs(1), ({ to }) => [to[0], to[1], -to[2]])
      );
    }
  });

  it("stands the head above the trunk and the trunk above the hips", () => {
    expect(topOf("head")).toBeGreaterThan(topOf("trunk"));
    expect(topOf("trunk")).toBeGreaterThan(topOf("hips"));
  });
});
