import { Schema } from "effect";

/**
 * Satellites in circular orbits around the Earth. Gravity is the only force
 * on them and it always points to the Earth's centre, so it supplies exactly
 * the centripetal acceleration their uniform circular motion needs: v² / r
 * equals GM / r². Constants: the Earth's GM, 3.986004418 × 10¹⁴ m³/s²
 * (IERS Conventions 2010), and its mean radius, 6,371 km (IUGG).
 */

/** The Earth's gravitational parameter, in m³/s². */
export const EARTH_GM = 3.986_004_418e14;

/** The Earth's mean radius, in metres. */
export const EARTH_RADIUS = 6.371e6;

/**
 * The orbits a learner can pick, by their height above the ground in
 * metres: the International Space Station (about 400 km), a GPS satellite
 * (20,200 km), and a geostationary satellite (35,786 km), which turns once
 * a sidereal day and so hangs over one spot of the equator.
 */
export const OrbitSchema = Schema.Literals(["station", "gps", "geostationary"]);
export type Orbit = typeof OrbitSchema.Type;
const ORBIT_HEIGHTS = {
  geostationary: 3.5786e7,
  gps: 2.02e7,
  station: 4e5,
} as const satisfies Record<Orbit, number>;

/** The radius, speed, period, and centripetal acceleration of an orbit. */
export function orbitMotion(orbit: Orbit) {
  const radius = EARTH_RADIUS + ORBIT_HEIGHTS[orbit];
  const speed = Math.sqrt(EARTH_GM / radius);
  return {
    acceleration: (speed * speed) / radius,
    period: (2 * Math.PI * radius) / speed,
    radius,
    speed,
  };
}

/** The Earth's sidereal day: one turn against the stars, in seconds (IERS). */
const SIDEREAL_DAY = 86_164.0905;

/**
 * How long the craft is drawn, as a share of its orbit's radius, so it reads
 * beside the Earth at every height and keeps one size on screen: far larger
 * than life (the space station, 109 m across, is drawn about 1,600 km long).
 * How far its side facing the Earth lies below its middle, as a share of its
 * length, and the share of its height above the ground that side may reach
 * down at most, so the craft never dips into the air.
 */
const CRAFT_SHARE = 0.24;
const CRAFT_DEPTH = 0.11;
const CRAFT_CLEARANCE = 0.9;

/** How long the velocity and the acceleration are drawn, as shares of the orbit's radius. */
const SPEED_SHARE = 0.42;
const PULL_SHARE = 0.3;

/**
 * How the scene draws an orbit with the Earth's radius as its unit: the
 * radius of the ring, the length of the craft, drawn large enough to see
 * and never reaching down into the air, the lengths of its velocity and acceleration, which show their
 * directions, and how many turns the Earth makes while the craft makes one.
 */
export function orbitView(orbit: Orbit) {
  const { period, radius } = orbitMotion(orbit);
  const ring = radius / EARTH_RADIUS;
  return {
    craft: Math.min(
      ring * CRAFT_SHARE,
      ((ring - 1) * CRAFT_CLEARANCE) / CRAFT_DEPTH
    ),
    pull: ring * PULL_SHARE,
    ring,
    speed: ring * SPEED_SHARE,
    spin: period / SIDEREAL_DAY,
  };
}
