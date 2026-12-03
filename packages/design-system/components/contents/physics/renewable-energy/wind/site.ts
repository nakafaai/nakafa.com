import type { RiseSchema } from "@repo/design-system/components/three/energy/land";
import { Schema } from "effect";

/**
 * One wind turbine with a 40 m rotor, set at three sites. The wind carries
 * ½ ρ A v³ watts through the rotor's disc, because faster air brings more
 * kilograms each second and each kilogram more energy. The rotor converts
 * 40% of it, below the 59.3% Betz limit. The site wind speeds are
 * illustrative steady averages.
 */

/** The density of air near sea level, in kilograms per cubic metre. */
const AIR_DENSITY = 1.225;

/** The rotor's radius, in metres. */
export const ROTOR_RADIUS = 40;

/** The share of the wind's power the turbine turns into electricity. */
const POWER_SHARE = 0.4;

/** The three sites the turbine can stand at. */
export const SiteSchema = Schema.Literals(["valley", "hill", "coast"]);
export type Site = typeof SiteSchema.Type;

/** Each site's average wind speed, in metres per second. */
export const SITE_WIND = {
  coast: 8,
  hill: 6,
  valley: 4,
} as const satisfies Record<Site, number>;

/** The open plain a site's rises stand on: level as far as the haze, where it fades as the stage's own ground does. */
const PLAIN = { drop: 0.02, plateau: 0.99, radius: 70, rough: 0 } as const;

/**
 * The rises of each site, around a turbine that always stands on the origin.
 * The hill and the valley end with the plain their rises stand on, whose
 * level the rises come down to and meet without a step.
 */
export const SITE_RISES = {
  coast: [
    {
      at: [-4.5, 0, 2.2],
      land: { drop: 0.65, plateau: 0.56, radius: 10.5, rough: 0.04 },
    },
  ],
  hill: [
    {
      at: [0, 0, 0],
      land: { drop: 1.2, plateau: 0.05, radius: 7, rough: 0.03 },
    },
    { at: [0, -1.1995, 0], land: PLAIN },
  ],
  valley: [
    {
      at: [-12, 4.69, -9],
      land: { drop: 4.7, plateau: 0, radius: 10, rough: 1.5 },
    },
    {
      at: [11, 6.09, -13],
      land: { drop: 6.1, plateau: 0, radius: 12, rough: 1.9 },
    },
    { at: [0, 0, 0], land: PLAIN },
  ],
} as const satisfies Record<Site, readonly (typeof RiseSchema.Type)[]>;

/** What lies under one site: what its land is made of, and the level of its sea. */
const PlaceSchema = Schema.Struct({
  ground: Schema.Literals(["grass", "sand"]),
  sea: Schema.optionalKey(Schema.Finite),
});

/**
 * What lies under each site: the grass of the hill and the valley, and the
 * sand of the coast with the sea that stands just below its beach. The
 * stage lays no ground of its own under any of them: the site's rises are
 * its land.
 */
export const SITE_GROUND = {
  coast: { ground: "sand", sea: -0.12 },
  hill: { ground: "grass" },
  valley: { ground: "grass" },
} as const satisfies Record<Site, typeof PlaceSchema.Type>;

/** The area the rotor sweeps, in square metres. */
const ROTOR_AREA = Math.PI * ROTOR_RADIUS * ROTOR_RADIUS;

/** The power the wind carries through the rotor's disc, in watts. */
export function windPower(site: Site) {
  return 0.5 * AIR_DENSITY * ROTOR_AREA * SITE_WIND[site] ** 3;
}

/** The turbine's electrical power, in watts. */
export function turbinePower(site: Site) {
  return windPower(site) * POWER_SHARE;
}

/** The energy a day of that wind gives, in kilowatt-hours. */
export function dailyEnergy(site: Site) {
  return (turbinePower(site) * 24) / 1000;
}
