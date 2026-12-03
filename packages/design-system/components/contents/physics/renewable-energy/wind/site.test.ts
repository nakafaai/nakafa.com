import { describe, expect, it } from "@effect/vitest";
import {
  dailyEnergy,
  SITE_GROUND,
  SITE_RISES,
  turbinePower,
  windPower,
} from "@repo/design-system/components/contents/physics/renewable-energy/wind/site";
import { landHeight } from "@repo/design-system/components/three/energy/land";
import { Array as Arr } from "effect";

const BEACH = SITE_RISES.coast[0];

describe("wind turbine at three sites", () => {
  it("carries ½ ρ A v³ through a 40 m rotor", () => {
    expect(windPower("valley")).toBeCloseTo(197_041, 0);
    expect(windPower("coast")).toBeCloseTo(1_576_325.5, 0);
  });

  it("gives eight times the power for twice the wind speed", () => {
    expect(turbinePower("coast") / turbinePower("valley")).toBeCloseTo(8, 9);
  });

  it("makes about 79 kW, 266 kW and 631 kW of electricity", () => {
    expect(turbinePower("valley") / 1000).toBeCloseTo(78.8, 1);
    expect(turbinePower("hill") / 1000).toBeCloseTo(266.0, 1);
    expect(turbinePower("coast") / 1000).toBeCloseTo(630.5, 1);
  });

  it("adds up a day of steady wind", () => {
    expect(dailyEnergy("hill")).toBeCloseTo(6384.1, 1);
  });
});

describe("the sites", () => {
  it("keep the turbine's foot on level land above the plain and the sea", () => {
    expect(landHeight(BEACH.land, -BEACH.at[0], -BEACH.at[2])).toBeCloseTo(
      0,
      9
    );
    expect(SITE_GROUND.coast.sea).toBeLessThan(0);
    expect(SITE_GROUND.coast.sea).toBeGreaterThan(-BEACH.land.drop);
  });

  it("bring the hill down to the plain it stands on, a hair under it so the two never part", () => {
    const [hill, plain] = SITE_RISES.hill;
    const foot = hill.at[1] - hill.land.drop;
    expect(foot).toBeLessThan(plain.at[1]);
    expect(plain.at[1] - foot).toBeLessThan(0.01);
    expect(plain.land.radius).toBeGreaterThan(10 * hill.land.radius - 1);
  });

  it("put the sea beside and behind the coastal headland", () => {
    const upwind = landHeight(BEACH.land, 3.5 - BEACH.at[0], 4.5 - BEACH.at[2]);
    const offshore = landHeight(BEACH.land, -BEACH.at[0], -5 - BEACH.at[2]);
    expect(upwind).toBeLessThan(SITE_GROUND.coast.sea);
    expect(offshore).toBeLessThan(SITE_GROUND.coast.sea);
  });

  it("bury the foot of each valley ridge under the valley floor", () => {
    for (const ridge of Arr.take(SITE_RISES.valley, 2)) {
      expect(ridge.at[1] - ridge.land.drop).toBeLessThan(0);
      expect(Math.hypot(ridge.at[0], ridge.at[2])).toBeGreaterThan(
        ridge.land.radius
      );
    }
  });
});
