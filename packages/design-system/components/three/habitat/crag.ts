import {
  cellsAt,
  fractalAt,
} from "@repo/design-system/components/three/field/noise";
import type { Mesh } from "@repo/design-system/components/three/flora/limb";
import type { Point } from "@repo/design-system/components/three/form/path";
import {
  cross,
  sub,
  unit,
} from "@repo/design-system/components/three/form/path";
import { Array as Arr, Schema } from "effect";

/**
 * A sea cliff, in metres: how high its edge stands above the sea, how far
 * its foot reaches under the water, how far the coast runs to each side of
 * the lab along z, how far out to sea the coast has curved at its two ends,
 * so the cliffs close a bay round the sea rather than end, how far its
 * grassy top runs inland, and which cliff it is. Its edge stands at x = 0 where the lab stands, z = 0; the sea lies on
 * the +x side and the land on the -x side.
 */
const CragSchema = Schema.Struct({
  along: Schema.Finite,
  back: Schema.Finite,
  bay: Schema.Finite,
  foot: Schema.Finite,
  height: Schema.Finite,
  seed: Schema.Int,
});
export type Crag = typeof CragSchema.Type;

/** How far either side of the lab the edge stays straight, in metres, before the coast bends. */
const STRAIGHT = 10;

/** How far the coast bends in and out along its length, in metres. */
const BEND = 9;

/** How deep the ledges of the bedding planes cut into the face, in metres, and how thick a bed is. */
const LEDGE = { bed: 1.8, deep: 0.55 } as const;

/** How deep the joints between the blocks cut, in metres, and how wide a block is. */
const JOINT = 0.45;
const BLOCK = 2.6;

/** How far the small buttresses and gullies along the coast stand out and back, in metres. */
const GULLY = 2.4;

/** How deep the waves cut their notch at the foot of the face, in metres. */
const NOTCH = 1.1;

/**
 * Where a column of the grid stands along the coast, from its share of the
 * way along, 0 to 1: columns crowd near the lab, where the camera looks
 * closest, and spread out toward the ends, which the haze hides.
 */
function alongAt(crag: Crag, across: number) {
  return crag.along * (2 * across - 1) ** 3;
}

/** The share of the way along the coast that `z` stands at, 0 to 1, so a texture keeps its size in metres. */
function shareAt(crag: Crag, z: number) {
  return z / (2 * crag.along) + 0.5;
}

/** 0 below `from`, 1 above `to`, and a smooth rise between. */
function smooth(from: number, to: number, value: number) {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
}

/**
 * Where the edge of the cliff stands at `z`, in metres along x: on x = 0
 * beside the lab, and further along the coast bending out into headlands
 * and back into coves, with small buttresses and gullies between, as it
 * curves out round its bay.
 */
export function edgeAt(crag: Crag, z: number) {
  const across = z / (4 * crag.along) + 0.5;
  const bends = fractalAt(across, 0.5, 3, 1, crag.seed, 3);
  const gullies = fractalAt(
    across,
    0.5,
    4 * Math.round(crag.along / 8),
    1,
    crag.seed + 3,
    2
  );
  const bay = crag.bay * (z / crag.along) ** 2;
  return (
    (BEND * 2 * (bends - 0.5) + GULLY * 2 * (gullies - 0.5) + bay) *
    smooth(STRAIGHT, 3 * STRAIGHT, Math.abs(z))
  );
}

/**
 * How far the face is cut back from its edge at `z` and height `y`, in
 * metres, never less than 0: a sharp ledge at the
 * top of each bed of rock, the joints between the blocks the beds are split
 * into, and the notch the waves cut at its foot. Nothing of the face stands
 * out past its edge, so whatever falls from the edge falls clear.
 */
export function recessAt(crag: Crag, z: number, y: number) {
  const across = shareAt(crag, z);
  const up = (y + crag.foot) / (crag.height + crag.foot);
  const length = 2 * crag.along;
  const wobble =
    fractalAt(across, up, Math.round(length / 10), 4, crag.seed + 5, 2) - 0.5;
  const bed = (y + crag.foot) / LEDGE.bed + 0.8 * wobble;
  const ledge = smooth(0.62, 0.95, bed - Math.floor(bed));
  const blocks = cellsAt(
    across,
    up,
    Math.round(length / BLOCK),
    9,
    crag.seed + 7
  );
  const joint = smooth(0.12, 0, blocks.second - blocks.nearest);
  const notch = Math.exp(-(((y - 0.6) / 1.6) ** 2));
  const lip = smooth(crag.height - 0.6, crag.height, y);
  return (LEDGE.deep * ledge + JOINT * joint + NOTCH * notch) * (1 - lip);
}

/**
 * How high the grassy top stands `inland` metres behind the edge at `z`:
 * level at the edge, then rolling gently up and down as it runs inland.
 */
export function topAt(crag: Crag, z: number, inland: number) {
  const roll = fractalAt(
    shareAt(crag, z),
    inland / crag.back,
    5,
    3,
    crag.seed + 11,
    3
  );
  return crag.height + 6 * (roll - 0.3) * smooth(4, 60, inland);
}

/**
 * A grid of places, `rows` up by `columns` across, as triangles facing the
 * side that going up then across turns toward, with normals from their
 * neighbours.
 */
function gridMesh(
  rows: number,
  columns: number,
  place: (across: number, up: number) => Point,
  uvAt: (place: Point, up: number) => readonly [number, number]
): Mesh {
  const step = 0.25 / Math.max(rows, columns);
  const vertices = Arr.flatMap(Arr.range(0, rows), (row) =>
    Arr.map(Arr.range(0, columns), (column) => {
      const across = column / columns;
      const up = row / rows;
      const here = place(across, up);
      return {
        normal: unit(
          cross(
            sub(place(across, up + step), here),
            sub(place(across + step, up), here)
          )
        ),
        position: here,
        uv: uvAt(here, up),
      };
    })
  );
  const stride = columns + 1;
  return {
    indices: Arr.flatMap(Arr.range(0, rows - 1), (row) =>
      Arr.flatMap(Arr.range(0, columns - 1), (column) => {
        const corner = row * stride + column;
        const above = corner + stride;
        return [corner, above, corner + 1, corner + 1, above, above + 1];
      })
    ),
    normals: Arr.flatMap(vertices, (vertex) => vertex.normal),
    positions: Arr.flatMap(vertices, (vertex) => vertex.position),
    uvs: Arr.flatMap(vertices, (vertex) => vertex.uv),
  };
}

/**
 * The rock face of the cliff as triangles, from its foot under the sea to
 * its edge, along the whole coast, facing the sea. Its normals follow every
 * ledge, joint and notch, so the low sun picks out the bedding.
 *
 * @param crag - The cliff
 * @param rows - How many rows run up the face
 * @param columns - How many columns run along the coast
 * @param band - The heights the face runs between, from its foot to its edge when not named
 */
export function faceMesh(
  crag: Crag,
  rows: number,
  columns: number,
  band: readonly [number, number] = [-crag.foot, crag.height]
) {
  return gridMesh(
    rows,
    columns,
    (across, up) => {
      const z = alongAt(crag, across);
      const y = band[0] + up * (band[1] - band[0]);
      return [edgeAt(crag, z) - recessAt(crag, z, y), y, z];
    },
    (place, up) => [shareAt(crag, place[2]), up]
  );
}

/**
 * The grassy top of the cliff as triangles, from its edge inland, facing the
 * sky. Rows crowd toward the edge, where the camera looks closest.
 *
 * @param crag - The cliff
 * @param rows - How many rows run inland
 * @param columns - How many columns run along the coast
 */
export function topMesh(crag: Crag, rows: number, columns: number) {
  return gridMesh(
    rows,
    columns,
    (across, up) => {
      const z = alongAt(crag, across);
      const inland = crag.back * up ** 2;
      return [edgeAt(crag, z) - inland, topAt(crag, z, inland), z];
    },
    (place, up) => [shareAt(crag, place[2]), up ** 2]
  );
}
