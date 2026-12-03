import { Array as Arr } from "effect";

/**
 * Procedural geometry and layout of an Earth-observing spacecraft inspired by
 * NASA's Terra (EOS AM-1), sized to 1.14 scene units from its aft propulsion
 * bay to the tip of its cantilevered solar wing.
 */

/** Number of flat thermal-blanket facets around the spacecraft bus. */
export const BUS_SIDES = 8;

/** Overall length and outer radius of the gold-foil spacecraft bus, along z. */
export const BUS = {
  bevel: 0.018,
  centerZ: -0.28,
  length: 0.44,
  radius: 0.112,
} as const;

/** Positions along z (relative to the bus centre) of the brushed-aluminium structural ribs. */
export const BUS_RIBS = [-0.19, -0.05, 0.09, 0.19] as const;

/**
 * The five hinged solar-array bays along the cantilevered +z wing: their
 * centre z coordinate and panel dimensions (width along x, length along z).
 */
export const SOLAR_WING = {
  bays: 5,
  gap: 0.01,
  panelLength: 0.105,
  panelWidth: 0.23,
  rootZ: 0.03,
  thick: 0.008,
  tiltX: -0.78,
} as const;

/** Turned profile of the white high-gain parabolic communication dish (radius, height). */
export const DISH_PROFILE = [
  [0, 0],
  [0.014, 0.002],
  [0.036, 0.006],
  [0.058, 0.014],
  [0.078, 0.025],
  [0.092, 0.036],
  [0.095, 0.036],
  [0.095, 0.031],
  [0.08, 0.02],
  [0.056, 0.009],
  [0.028, 0.002],
  [0, -0.003],
] as const;

/** Turned profile of one flared aft propulsion thruster nozzle (radius, height). */
export const NOZZLE_PROFILE = [
  [0.007, 0.032],
  [0.01, 0.024],
  [0.009, 0.018],
  [0.015, 0.006],
  [0.021, -0.014],
  [0.022, -0.014],
  [0.019, 0.004],
  [0.012, 0.018],
] as const;

/** Turned profile of an optical instrument baffle (MODIS / MISR), hanging down from y = 0. */
export const BAFFLE_PROFILE = [
  [0, 0],
  [0.042, 0],
  [0.044, -0.008],
  [0.042, -0.048],
  [0.038, -0.056],
  [0.032, -0.056],
  [0.032, -0.014],
  [0, -0.014],
] as const;

/** Turned profile of a CERES scanning radiometer drum. */
export const CERES_PROFILE = [
  [0, 0],
  [0.024, 0],
  [0.027, -0.005],
  [0.027, -0.026],
  [0.022, -0.031],
  [0, -0.031],
] as const;

/** Four aft propulsion nozzles placed symmetrically around the thrust ring. */
export const THRUSTERS = [
  [-0.042, -0.042],
  [0.042, -0.042],
  [-0.042, 0.042],
  [0.042, 0.042],
] as const;

/** Centre z coordinate of each hinged panel along the cantilevered solar wing. */
export function solarBayCenters() {
  const pitch = SOLAR_WING.panelLength + SOLAR_WING.gap;
  return Arr.makeBy(
    SOLAR_WING.bays,
    (index) => SOLAR_WING.rootZ + SOLAR_WING.panelLength / 2 + index * pitch
  );
}

/**
 * Builds a flat-faceted octagonal spacecraft bus along the z axis with
 * bevelled end bulkheads and tiled planar UVs, so crinkled gold Kapton MLI
 * blankets catch hard directional sunlight across each flat facet.
 *
 * @param length - Total bus length along z
 * @param radius - Outer circumradius of the octagon
 * @param bevel - Chamfer setback at both end bulkheads
 * @param tiles - Texture tiles per scene unit
 */
export function octagonalBus(
  length: number,
  radius: number,
  bevel: number,
  tiles: number
) {
  const half = length / 2;
  const inner = radius - bevel;
  const rings = [
    [0, -half],
    [inner, -half],
    [radius, -half + bevel],
    [radius, half - bevel],
    [inner, half],
    [0, half],
  ] as const;

  const triangles = BUS_SIDES * ((rings.length - 3) * 2 + 2);
  const positions = new Float32Array(triangles * 9);
  const normals = new Float32Array(triangles * 9);
  const uvs = new Float32Array(triangles * 6);
  let vertex = 0;

  const writeTri = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    c: readonly [number, number, number],
    uvA: readonly [number, number],
    uvB: readonly [number, number],
    uvC: readonly [number, number]
  ) => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    const inv = len > 0 ? 1 / len : 1;
    positions.set([...a, ...b, ...c], vertex * 3);
    normals.set(
      [
        nx * inv,
        ny * inv,
        nz * inv,
        nx * inv,
        ny * inv,
        nz * inv,
        nx * inv,
        ny * inv,
        nz * inv,
      ],
      vertex * 3
    );
    uvs.set([...uvA, ...uvB, ...uvC], vertex * 2);
    vertex += 3;
  };

  for (let side = 0; side < BUS_SIDES; side += 1) {
    const a0 = ((side + 0.5) / BUS_SIDES) * Math.PI * 2;
    const a1 = ((side + 1.5) / BUS_SIDES) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    const u0 = side * (radius * 0.76) * tiles;
    const u1 = (side + 1) * (radius * 0.76) * tiles;

    for (let ring = 0; ring < rings.length - 1; ring += 1) {
      const [r0, z0] = rings[ring];
      const [r1, z1] = rings[ring + 1];
      const p00: readonly [number, number, number] = [r0 * c0, r0 * s0, z0];
      const p10: readonly [number, number, number] = [r0 * c1, r0 * s1, z0];
      const p01: readonly [number, number, number] = [r1 * c0, r1 * s0, z1];
      const p11: readonly [number, number, number] = [r1 * c1, r1 * s1, z1];

      const v0 = (z0 + half) * tiles;
      const v1 = (z1 + half) * tiles;
      if (r0 === 0) {
        writeTri(
          p00,
          p11,
          p01,
          [0, 0],
          [r1 * c1 * tiles, r1 * s1 * tiles],
          [r1 * c0 * tiles, r1 * s0 * tiles]
        );
      } else if (r1 === 0) {
        writeTri(
          p00,
          p10,
          p01,
          [r0 * c0 * tiles, r0 * s0 * tiles],
          [r0 * c1 * tiles, r0 * s1 * tiles],
          [0, 0]
        );
      } else {
        writeTri(p00, p10, p11, [u0, v0], [u1, v0], [u1, v1]);
        writeTri(p00, p11, p01, [u0, v0], [u1, v1], [u0, v1]);
      }
    }
  }

  return { normals, positions, uvs };
}
