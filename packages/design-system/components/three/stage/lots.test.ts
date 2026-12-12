import { describe, expect, it } from "@effect/vitest";
import { townHouses } from "@repo/design-system/components/three/stage/lots";
import { Array as Arr } from "effect";

describe("townHouses", () => {
  const houses = townHouses({ x: [0, 100], z: [0, 100] }, 100, 12);

  it("lines every side of a block with houses inside the block", () => {
    expect(houses.length).toBeGreaterThan(12);
    for (const house of houses) {
      expect(house.x - house.long / 2).toBeGreaterThan(6);
      expect(house.x).toBeLessThan(94);
      expect(house.z).toBeGreaterThan(6);
      expect(house.z).toBeLessThan(94);
    }
  });

  it("turns the ridges of the side rows along their street", () => {
    expect(Arr.some(houses, (house) => house.turn !== 0)).toBe(true);
    expect(Arr.some(houses, (house) => house.turn === 0)).toBe(true);
  });

  it("builds the same town on every call", () => {
    expect(townHouses({ x: [0, 100], z: [0, 100] }, 100, 12)).toEqual(houses);
  });
});

describe("townHouses with ground kept clear", () => {
  it("leaves out every house whose middle stands on the clear ground", () => {
    const clear = { x: [0, 50], z: [0, 30] } as const;
    const kept = townHouses({ x: [0, 100], z: [0, 100] }, 100, 12, [clear]);
    const all = townHouses({ x: [0, 100], z: [0, 100] }, 100, 12);
    expect(kept.length).toBeLessThan(all.length);
    for (const house of kept) {
      expect(
        house.x >= 0 && house.x <= 50 && house.z >= 0 && house.z <= 30
      ).toBe(false);
    }
  });
});
