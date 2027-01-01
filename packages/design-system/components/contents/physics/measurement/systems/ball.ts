import { Schema } from "effect";

/**
 * A 16 lb bowling ball, the heaviest the rules allow, 8.5 in across, weighed
 * and measured in three unit systems. FPS counts feet and pounds, CGS
 * centimetres and grams, MKS metres and kilograms, and all three count
 * seconds. The ball does not change; only the numbers do.
 */

/** The ball's diameter, in metres: 8.5 inches. */
export const BALL_DIAMETER = 8.5 * 0.0254;

/** The ball's mass, in kilograms: 16 pounds. */
export const BALL_MASS = 16 * 0.453_592_37;

/** The unit systems, each with its length and mass unit in metres and kilograms. */
export const UnitSystemSchema = Schema.Literals(["fps", "cgs", "mks"]);
const UNIT_SYSTEMS = {
  cgs: { length: 0.01, mass: 0.001 },
  fps: { length: 0.3048, mass: 0.453_592_37 },
  mks: { length: 1, mass: 1 },
} as const;

/** The ball's diameter and mass in `system`'s units. */
export function ballIn(system: typeof UnitSystemSchema.Type) {
  const units = UNIT_SYSTEMS[system];
  return {
    diameter: BALL_DIAMETER / units.length,
    mass: BALL_MASS / units.mass,
  };
}

/**
 * The dial of the platform scale printed in each system: 20 lb at full
 * scale, so the needle stands at one place for the ball in all three. FPS
 * numbers every 2 lb, MKS every kilogram and CGS every 2000 g. `unitMass`
 * is the system's mass unit, in kilograms, which turns the ball's mass into
 * the dial's reading.
 */
export const DIAL_SCALES = {
  cgs: {
    scale: { full: 9071.8474, major: 2000, minor: 500, unit: "g" },
    unitMass: UNIT_SYSTEMS.cgs.mass,
  },
  fps: {
    scale: { full: 20, major: 2, minor: 0.5, unit: "lb" },
    unitMass: UNIT_SYSTEMS.fps.mass,
  },
  mks: {
    scale: { full: 9.071_847_4, major: 1, minor: 0.2, unit: "kg" },
    unitMass: UNIT_SYSTEMS.mks.mass,
  },
} as const;
