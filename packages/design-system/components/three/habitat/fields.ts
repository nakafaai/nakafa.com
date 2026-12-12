import {
  chanceAt,
  fractalAt,
} from "@repo/design-system/components/three/field/noise";
import { Array as Arr, Schema } from "effect";

/**
 * Farmland as a camera sees it from a few hundred metres up, painted into
 * one square tile that repeats without a seam: a grid of fields, some split
 * into two strips, each sown with its own crop or left as ploughed soil and
 * furrowed one way or the other, mottled by the soil under it, with
 * hedgerows and farm tracks along their edges and a farmstead in a few of
 * them. Every texel comes from a hash of its place, so the land looks the
 * same on every device and every visit.
 */

/** One tone as its red, green and blue, each from 0 to 255. */
const ToneSchema = Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]);
type Tone = typeof ToneSchema.Type;

/** How many fields lie across one side of the tile. */
export const FIELDS = 8;

/** The crops and the bare soil a field shows from the air. */
const CROPS: readonly Tone[] = [
  [190, 168, 96],
  [118, 144, 64],
  [92, 124, 56],
  [146, 118, 82],
  [138, 156, 74],
  [74, 104, 50],
  [172, 156, 108],
];

/** The dark green of a hedgerow, the pale gravel of a farm track, a farmhouse's tiled roof and its yard. */
const HEDGE: Tone = [46, 68, 36];
const TRACK: Tone = [176, 166, 144];
const ROOF: Tone = [148, 76, 54];
const YARD: Tone = [158, 150, 128];

/** How wide a hedgerow and a track lie, in texels of a field 128 texels wide. */
const HEDGE_WIDTH = 2.6;
const TRACK_WIDTH = 1.4;

/** A tone made lighter or darker by `shade`, kept within its channels. */
function shaded([red, green, blue]: Tone, shade: number): Tone {
  return [
    Math.min(255, red * shade),
    Math.min(255, green * shade),
    Math.min(255, blue * shade),
  ];
}

/** What runs along one edge of a field: a hedgerow, a track, or nothing. */
function edgeAt(line: number, along: number, seed: number) {
  const chance = chanceAt(line, along, seed);
  if (chance < 0.45) {
    return "hedge";
  }
  return chance < 0.75 ? "track" : "open";
}

/**
 * The tone of the farmland at a texel of a tile `size` texels wide.
 *
 * @param x - The texel's column, from 0
 * @param y - The texel's row, from 0
 * @param size - The tile's width in texels
 */
export function farmTone(x: number, y: number, size: number): Tone {
  const cell = size / FIELDS;
  const scale = cell / 128;
  const column = Math.floor(x / cell);
  const row = Math.floor(y / cell);
  const across = x / cell - column;
  const along = y / cell - row;
  const split = chanceAt(column, row, 3) < 0.4;
  const part = split && across > 0.5 ? 1 : 0;
  const crop = Arr.getUnsafe(
    CROPS,
    Math.floor(chanceAt(column * 2 + part, row, 5) * CROPS.length)
  );
  const furrow = chanceAt(column, row * 2 + part, 7) < 0.5 ? across : along;
  const mottle = fractalAt(x / size, y / size, 24, 24, 9);
  let tone = shaded(
    crop,
    0.88 + 0.22 * mottle + 0.05 * Math.sin(furrow * cell * 2.1)
  );
  const house = chanceAt(column, row, 21) < 0.16;
  if (house && Math.abs(across - 0.3) < 0.08 && Math.abs(along - 0.3) < 0.08) {
    tone = YARD;
  }
  if (
    house &&
    Math.abs(across - 0.3) < 0.035 &&
    Math.abs(along - 0.3) < 0.025
  ) {
    tone = shaded(ROOF, across < 0.3 ? 1.08 : 0.82);
  }
  const edges = [
    { gap: across * cell, kind: edgeAt(column, row, 11) },
    { gap: (1 - across) * cell, kind: edgeAt(column + 1, row, 11) },
    { gap: along * cell, kind: edgeAt(row, column, 13) },
    { gap: (1 - along) * cell, kind: edgeAt(row + 1, column, 13) },
    ...(split
      ? [{ gap: Math.abs(across - 0.5) * cell, kind: "track" as const }]
      : []),
  ];
  for (const edge of edges) {
    if (edge.kind === "hedge" && edge.gap < HEDGE_WIDTH * scale) {
      tone = shaded(HEDGE, 0.75 + 0.5 * mottle);
    }
    if (edge.kind === "track" && edge.gap < TRACK_WIDTH * scale) {
      tone = TRACK;
    }
  }
  return tone;
}

/**
 * The farmland tile as texels, four bytes each, row by row.
 *
 * @param size - The tile's width and height in texels
 */
export function paintFarmland(size: number) {
  const texels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const [red, green, blue] = farmTone(x, y, size);
      const at = (y * size + x) * 4;
      texels[at] = red;
      texels[at + 1] = green;
      texels[at + 2] = blue;
      texels[at + 3] = 255;
    }
  }
  return texels;
}
