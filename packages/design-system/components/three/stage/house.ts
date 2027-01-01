import { Array as Arr } from "effect";

/**
 * The shapes every house of a town shares, one unit long, deep and tall to
 * its eaves, so one geometry serves every house and each house scales it:
 * the walls with their two gable ends, and the two slopes of the roof over
 * them, which overhang the walls a little. The ridge runs along x; the base
 * stands on y = 0.
 */

/** How high the ridge stands over the eaves, as a share of the wall's height. */
export const RISE = 0.45;

/** How far the roof overhangs the walls at the eaves and the gables, as shares of the house. */
const EAVE = 0.06;
const GABLE = 0.04;

/** How far the roof lies over the walls' gables, so the two never meet in one plane. */
const LIFT = 0.02;

/** A corner of a mesh, in the house's unit space. */
type Corner = readonly [number, number, number];

/** The numbers of a mesh built from flat faces, each face a fan of its corners with its own normal. */
function facets(faces: readonly (readonly Corner[])[]) {
  const corners = Arr.flatMap(faces, (face) => face);
  const positions = new Float32Array(corners.length * 3);
  const normals = new Float32Array(corners.length * 3);
  let at = 0;
  const indices = Arr.flatMap(faces, (face) => {
    const [a, b, c] = face;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ] as const;
    const size = Math.hypot(n[0], n[1], n[2]);
    const first = at;
    Arr.forEach(face, (corner) => {
      positions.set(corner, at * 3);
      normals.set([n[0] / size, n[1] / size, n[2] / size], at * 3);
      at += 1;
    });
    return Arr.flatMap(Arr.range(1, face.length - 2), (index) => [
      first,
      first + index,
      first + index + 1,
    ]);
  });
  return { indices, normals, positions };
}

/**
 * The walls of a house: four sides to the eaves and the two gable ends up
 * to the ridge, every face looking out. The floor is left open, as it
 * stands on the ground.
 */
export function wallMesh() {
  const top = 1 + RISE;
  return facets([
    [
      [-0.5, 0, 0.5],
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
      [-0.5, 1, 0.5],
    ],
    [
      [0.5, 0, -0.5],
      [-0.5, 0, -0.5],
      [-0.5, 1, -0.5],
      [0.5, 1, -0.5],
    ],
    [
      [0.5, 0, 0.5],
      [0.5, 0, -0.5],
      [0.5, 1, -0.5],
      [0.5, top, 0],
      [0.5, 1, 0.5],
    ],
    [
      [-0.5, 0, -0.5],
      [-0.5, 0, 0.5],
      [-0.5, 1, 0.5],
      [-0.5, top, 0],
      [-0.5, 1, -0.5],
    ],
  ]);
}

/** The two slopes of the roof, from the eaves up to the ridge, overhanging the walls. */
export function roofMesh() {
  const ridge = 1 + RISE + LIFT;
  const eave = 1 - (EAVE * RISE) / 0.5 + LIFT;
  const end = 0.5 + GABLE;
  const side = 0.5 + EAVE;
  return facets([
    [
      [-end, eave, side],
      [end, eave, side],
      [end, ridge, 0],
      [-end, ridge, 0],
    ],
    [
      [end, eave, -side],
      [-end, eave, -side],
      [-end, ridge, 0],
      [end, ridge, 0],
    ],
  ]);
}

/**
 * A block one unit wide, deep and tall on y = 0, every face looking out but
 * the floor: a shop under a flat roof, a pane, a door, a sign or an awning,
 * each scaled to its size.
 */
export function blockMesh() {
  return facets([
    [
      [-0.5, 0, 0.5],
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
      [-0.5, 1, 0.5],
    ],
    [
      [0.5, 0, -0.5],
      [-0.5, 0, -0.5],
      [-0.5, 1, -0.5],
      [0.5, 1, -0.5],
    ],
    [
      [0.5, 0, 0.5],
      [0.5, 0, -0.5],
      [0.5, 1, -0.5],
      [0.5, 1, 0.5],
    ],
    [
      [-0.5, 0, -0.5],
      [-0.5, 0, 0.5],
      [-0.5, 1, 0.5],
      [-0.5, 1, -0.5],
    ],
    [
      [-0.5, 1, 0.5],
      [0.5, 1, 0.5],
      [0.5, 1, -0.5],
      [-0.5, 1, -0.5],
    ],
  ]);
}
