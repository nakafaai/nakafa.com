import { Array as Arr } from "effect";

/**
 * The face of a crystalline silicon solar panel, built as a 60-cell module
 * is: sixty 156 mm monocrystalline cells in six columns of ten, 3 mm apart
 * on a white backsheet, wired in strings by five busbars each, under
 * tempered glass in a 35 mm anodised aluminium frame. Lengths are in metres.
 */
export const PANEL = {
  /** The white backsheet left between the outer cells and the frame. */
  border: 0.012,
  /** The busbars printed across each cell, which the string ribbons join. */
  busbars: 5,
  /** The side of one pseudo-square cell. */
  cell: 0.156,
  /** How far each corner of a cell is cut off, where the round ingot showed. */
  chamfer: 0.011,
  /** The cells across the panel's width. */
  columns: 6,
  /** The depth of the frame, from the back of the panel to the lip over the glass. */
  depth: 0.035,
  /** The gap between neighbouring cells. */
  gap: 0.003,
  /** The width of the frame's lip over the edge of the glass. */
  rim: 0.012,
  /** The cells along the panel's length. */
  rows: 10,
} as const;

/** The width and length of the laminate inside the frame: the cells and the backsheet around them. */
export function laminateSize() {
  const span = (count: number) =>
    count * PANEL.cell + (count - 1) * PANEL.gap + 2 * PANEL.border;
  return { length: span(PANEL.rows), width: span(PANEL.columns) };
}

/** The panel's outside width and length, frame included. */
export function panelSize() {
  const laminate = laminateSize();
  return {
    length: laminate.length + 2 * PANEL.rim,
    width: laminate.width + 2 * PANEL.rim,
  };
}

/**
 * Where each cell lies on the laminate, as shares of its width (`u`) and
 * length (`v`) from one corner: the near corner of the cell and its side,
 * row by row. A picture of the laminate draws every cell at these places.
 */
export function cellPlaces() {
  const { length, width } = laminateSize();
  const pitch = PANEL.cell + PANEL.gap;
  return Arr.flatMap(Arr.range(0, PANEL.rows - 1), (row) =>
    Arr.map(Arr.range(0, PANEL.columns - 1), (column) => ({
      column,
      row,
      u: (PANEL.border + column * pitch) / width,
      v: (PANEL.border + row * pitch) / length,
    }))
  );
}

/** Where each busbar crosses a cell, as shares of the cell's side from its edge, evenly spaced. */
export function busbarShares() {
  return Arr.map(
    Arr.range(1, PANEL.busbars),
    (bar) => (bar - 0.5) / PANEL.busbars
  );
}
