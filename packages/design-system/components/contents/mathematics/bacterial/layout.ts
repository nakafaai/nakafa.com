import { Array as Arr, Schema } from "effect";

/** One cell of the dish: its centre and its radius, in the units of the box it lies in. */
const CellSchema = Schema.Struct({
  radius: Schema.Finite,
  x: Schema.Finite,
  y: Schema.Finite,
});
type Cell = typeof CellSchema.Type;

/** Share of a generation spent growing before the cells divide. */
export const GROWTH_SHARE = 0.6;
/** Share of a grid slot a cell's diameter fills, so neighbours never touch. */
const FILL = 0.72;

/** The largest slot a cell may take, as a share of the box's height, so a lone cell stays the size of a cell. */
const LARGEST = 0.45;

/** How far a cell may stand off the middle of its slot, as a share of the slot, so a colony does not look ruled. */
const DRIFT = 0.08;

/** A steady pseudo-random share from 0 to 1 for one cell and one axis, the same on every device. */
function drift(index: number, axis: number) {
  const wave = Math.sin(index * 12.9898 + axis * 78.233) * 43_758.5453;
  return wave - Math.floor(wave);
}

/**
 * Places a number of cells on the smallest even grid that fits a box, each
 * near the middle of its slot and a little off it, as cells lie in a real
 * colony, filling the box in reading order. A grid of few cells stands in
 * the middle of the box, its cells no larger than a cell may be.
 */
export function cellGrid(count: number, width: number, height: number) {
  if (count <= 0 || width <= 0 || height <= 0) {
    return [];
  }
  const columns = Math.min(
    count,
    Math.max(1, Math.ceil(Math.sqrt((count * width) / height)))
  );
  const rows = Math.ceil(count / columns);
  const slot = Math.min(width / columns, height / rows, height * LARGEST);
  const left = (width - columns * slot) / 2;
  const top = (height - rows * slot) / 2;
  return Arr.makeBy(
    count,
    (index): Cell => ({
      radius: (slot * FILL) / 2,
      x:
        left +
        ((index % columns) + 0.5 + (drift(index, 0) - 0.5) * 2 * DRIFT) * slot,
      y:
        top +
        (Math.floor(index / columns) +
          0.5 +
          (drift(index, 1) - 0.5) * 2 * DRIFT) *
          slot,
    })
  );
}

/** Eases a share in and out, so a division starts and ends softly. */
function ease(share: number) {
  return share * share * (3 - 2 * share);
}

/** One cell's way through a generation: the place it starts from, as its parent, and the place it lands on. */
const PathSchema = Schema.Struct({ from: CellSchema, to: CellSchema });
type Path = typeof PathSchema.Type;

/**
 * The way of every cell through one generation. For most of a generation
 * the cells only grow; in its last part every cell divides, and each
 * daughter moves from its parent's place to its own place in the next
 * generation's grid. A daughter's parent is the cell at the same share of
 * the line, so a ratio of three gives each parent three daughters. A
 * generation that keeps its number of cells keeps them where they are.
 *
 * @param current - How many cells the generation starts with
 * @param next - How many cells it ends with
 * @param width - The width of the box the cells lie in
 * @param height - The height of the box
 */
export function divisionPlan(
  current: number,
  next: number,
  width: number,
  height: number
): readonly Path[] {
  const parents = cellGrid(current, width, height);
  if (next === current) {
    return Arr.map(parents, (cell) => ({ from: cell, to: cell }));
  }
  const daughters = cellGrid(next, width, height);
  return Arr.flatMap(daughters, (daughter, index) =>
    Arr.map(
      Arr.take(Arr.drop(parents, Math.floor((index * current) / next)), 1),
      (parent) => ({ from: parent, to: daughter })
    )
  );
}

/**
 * Writes where every cell of a plan stands at `phase` of its generation into
 * `cells`, as its x, its y and its radius one after another, without
 * making anything new, so it can run on every frame. A cell grows by 12
 * percent before it divides, and its daughters leave at that size.
 *
 * @param plan - The way of every cell through the generation
 * @param phase - How far the generation has gone, from 0 to 1
 * @param cells - Where the places are written, three numbers per cell
 */
export function placeCells(
  plan: readonly Path[],
  phase: number,
  cells: Float32Array
) {
  const grown = 1 + 0.12 * Math.min(1, phase / GROWTH_SHARE);
  const share =
    phase < GROWTH_SHARE
      ? 0
      : ease((phase - GROWTH_SHARE) / (1 - GROWTH_SHARE));
  let at = 0;
  for (const path of plan) {
    const radius = path.from.radius * grown;
    cells[at] = path.from.x + (path.to.x - path.from.x) * share;
    cells[at + 1] = path.from.y + (path.to.y - path.from.y) * share;
    cells[at + 2] = radius + (path.to.radius - radius) * share;
    at += 3;
  }
}
