import { describe, expect, it } from "@effect/vitest";
import {
  EARTH_GM,
  orbitMotion,
  orbitView,
} from "@repo/design-system/components/contents/physics/kinematics/orbit/satellite";

describe("orbitMotion", () => {
  it("circles the space station at about 7.67 km/s every 92.4 minutes", () => {
    const station = orbitMotion("station");
    expect(station.speed / 1000).toBeCloseTo(7.67, 2);
    expect(station.period / 60).toBeCloseTo(92.4, 1);
    expect(station.acceleration).toBeCloseTo(8.69, 2);
  });

  it("turns a geostationary satellite once a sidereal day, 23 h 56 min", () => {
    expect(orbitMotion("geostationary").period / 3600).toBeCloseTo(23.93, 2);
  });

  it("makes the centripetal acceleration equal gravity there, GM / r squared", () => {
    const gps = orbitMotion("gps");
    expect(gps.acceleration).toBeCloseTo(EARTH_GM / gps.radius ** 2);
    expect(gps.period / 3600).toBeCloseTo(11.97, 1);
  });
});

describe("orbitView", () => {
  it("draws the space station's craft large enough to see, its Earth side still above the air", () => {
    const view = orbitView("station");
    expect(view.ring).toBeCloseTo(1.0628, 4);
    expect(view.craft).toBeCloseTo(view.ring * 0.24, 6);
    expect(view.ring - view.craft * 0.11).toBeGreaterThan(1.014);
    expect(view.spin).toBeCloseTo(0.0643, 3);
  });

  it("turns the Earth once while a geostationary craft circles once", () => {
    const view = orbitView("geostationary");
    expect(view.spin).toBeCloseTo(1, 3);
    expect(view.craft).toBeCloseTo(view.ring * 0.24, 6);
    expect(view.speed).toBeGreaterThan(view.pull);
  });
});
