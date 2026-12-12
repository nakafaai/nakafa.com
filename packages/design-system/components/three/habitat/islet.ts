import { fractalAt } from "@repo/design-system/components/three/field/noise";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { Array as Arr, Schema } from "effect";
import { BufferGeometry, Color, Float32BufferAttribute } from "three";

/**
 * The land of a small island in a calm sea, at real size in metres: a crown
 * of grass and scrub over a smooth band of beach that runs down to the
 * water, its coastline wandering in coves and points, and a shelf of sand
 * that falls away under the water. The sea's level is height 0. The tones
 * lie in the vertices, so the beach shades smoothly from wet to dry sand and
 * on into the grass with no texture to repeat.
 */

/** An island's shape: how far its coast reaches from its middle and how high its crown stands, in metres, and which island it is. */
const IsletShapeSchema = Schema.Struct({
  height: Schema.Finite,
  radius: Schema.Finite,
  seed: Schema.Finite,
});
type IsletShape = typeof IsletShapeSchema.Type;

/** How deep the sand shelf runs under the water before it levels off, in metres. */
const SHELF = 3;

/** How far past the coast the shelf runs, as a share of the radius. */
const SHELF_REACH = 0.4;

/** How far the coves and points carry the coast in and out, as a share of the radius. */
const WANDER = 0.32;

/** How high the beach climbs over the water before the grass begins, in metres, and how soft that edge is. */
const BEACH = 0.7;
const BLEND = 0.45;

/** How many cells the mesh has along each side. */
const CELLS = 72;

/** The tones of wet sand, dry sand, grass and scrub. */
const WET = new Color(MARINE_COLORS.wetSand);
const SAND = new Color(MARINE_COLORS.sand);
const GRASS = new Color(MARINE_COLORS.turf);
const SCRUB = new Color(MARINE_COLORS.scrub);

/** Eases from 0 to 1 as `t` crosses from 0 to 1. */
function ease(t: number) {
  const clamped = Math.min(Math.max(t, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * How far the coast reaches from the middle toward a place, in metres:
 * the radius carried in and out by coves and points round the island, and
 * by smaller bays where the place lies.
 */
export function coastReach(shape: IsletShape, x: number, z: number) {
  const turn = Math.atan2(z, x);
  const coves = fractalAt(
    0.5 + 0.3 * Math.cos(turn),
    0.5 + 0.3 * Math.sin(turn),
    3,
    3,
    shape.seed
  );
  const bays = fractalAt(
    x / (5 * shape.radius) + 0.5,
    z / (5 * shape.radius) + 0.5,
    8,
    8,
    shape.seed + 1
  );
  return (
    shape.radius *
    (1 + 2 * WANDER * (coves - 0.5) + 0.5 * WANDER * (bays - 0.5))
  );
}

/**
 * How high the island stands at a place, in metres over the water: its
 * crown rising from the coast, and its shelf falling away under the sea.
 */
export function isletHeight(shape: IsletShape, x: number, z: number) {
  const share = Math.hypot(x, z) / coastReach(shape, x, z);
  if (share >= 1) {
    return -SHELF * ease((share - 1) / SHELF_REACH);
  }
  const rise = (1 - share * share) ** 1.4;
  const knolls =
    fractalAt(
      x / (2 * shape.radius) + 0.5,
      z / (2 * shape.radius) + 0.5,
      4,
      4,
      shape.seed + 2
    ) - 0.5;
  return shape.height * rise * (1 + 0.6 * knolls);
}

/**
 * The tone of the island where it stands `height` metres over the water,
 * with `mottle` from 0 to 1 breaking up the grass into scrub: wet sand at
 * the water, dry sand up the beach, then grass.
 */
export function isletTone(height: number, mottle: number) {
  const wet = WET.clone().lerp(SAND, ease(height / 0.35));
  const grass = GRASS.clone().lerp(SCRUB, ease((mottle - 0.42) / 0.3));
  return wet.lerp(grass, ease((height - BEACH) / BLEND));
}

/** The island as one mesh over a square round its middle, its tones in its vertices. */
export function isletGeometry(shape: IsletShape) {
  const half = shape.radius * (1 + WANDER) * (1 + SHELF_REACH);
  const row = CELLS + 1;
  const points = Arr.flatMap(Arr.range(0, CELLS), (down) =>
    Arr.map(Arr.range(0, CELLS), (across) => {
      const x = (across / CELLS - 0.5) * 2 * half;
      const z = (down / CELLS - 0.5) * 2 * half;
      return [x, isletHeight(shape, x, z), z] as const;
    })
  );
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(Arr.flatten(points), 3)
  );
  geometry.setAttribute(
    "color",
    new Float32BufferAttribute(
      Arr.flatMap(points, ([x, y, z]) => {
        const tone = isletTone(
          y,
          fractalAt(x / half + 0.5, z / half + 0.5, 12, 12, shape.seed + 3)
        );
        return [tone.r, tone.g, tone.b];
      }),
      3
    )
  );
  geometry.setIndex(
    Arr.flatMap(Arr.range(0, CELLS - 1), (down) =>
      Arr.flatMap(Arr.range(0, CELLS - 1), (across) => {
        const near = down * row + across;
        const far = near + row;
        return [near, far, near + 1, near + 1, far, far + 1];
      })
    )
  );
  geometry.computeVertexNormals();
  return geometry;
}
