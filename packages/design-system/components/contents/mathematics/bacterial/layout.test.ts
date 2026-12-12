import { describe, expect, it } from "@effect/vitest";
import {
  cellGrid,
  divisionPlan,
  GROWTH_SHARE,
  placeCells,
} from "@repo/design-system/components/contents/mathematics/bacterial/layout";
import { Array as Arr } from "effect";

/** The x, y and radius of the cell at `index` in a written buffer. */
function cellAt(cells: Float32Array, index: number) {
  return Arr.map([0, 1, 2], (part) => cells[index * 3 + part] ?? 0);
}

describe("bacteria layout", () => {
  it("fits every cell inside its box, each near the middle of its own slot", () => {
    const cells = cellGrid(8, 400, 200);

    expect(cells).toHaveLength(8);
    for (const { radius, x, y } of cells) {
      expect(x - radius * 1.12).toBeGreaterThanOrEqual(0);
      expect(x + radius * 1.12).toBeLessThanOrEqual(400);
      expect(y - radius * 1.12).toBeGreaterThanOrEqual(0);
      expect(y + radius * 1.12).toBeLessThanOrEqual(200);
    }
    expect(cellGrid(0, 400, 200)).toStrictEqual([]);
    expect(cellGrid(4, 0, 200)).toStrictEqual([]);
  });

  it("stands a lone cell in the middle of its box at the size of a cell", () => {
    const [cell] = cellGrid(1, 400, 200);

    expect(cell?.radius).toBeCloseTo(32.4);
    expect(Math.abs((cell?.x ?? 0) - 200)).toBeLessThanOrEqual(7.21);
    expect(Math.abs((cell?.y ?? 0) - 100)).toBeLessThanOrEqual(7.21);
  });

  it("grows the cells in place before they divide", () => {
    const plan = divisionPlan(2, 4, 400, 200);
    const start = new Float32Array(12);
    const grown = new Float32Array(12);
    placeCells(plan, 0, start);
    placeCells(plan, GROWTH_SHARE, grown);

    expect(plan).toHaveLength(4);
    expect(cellAt(grown, 0)[0]).toBe(cellAt(start, 0)[0]);
    expect(cellAt(grown, 0)[2]).toBeCloseTo(
      (cellAt(start, 0)[2] ?? 0) * 1.12,
      4
    );
  });

  it("splits each parent into its daughters and lands them on the next grid", () => {
    const parents = cellGrid(2, 400, 200);
    const daughters = cellGrid(6, 400, 200);
    const plan = divisionPlan(2, 6, 400, 200);
    const beginning = new Float32Array(18);
    const end = new Float32Array(18);
    placeCells(plan, GROWTH_SHARE, beginning);
    placeCells(plan, 1, end);

    expect(Arr.makeBy(3, (index) => cellAt(beginning, index)[0])).toStrictEqual(
      Arr.makeBy(3, () => Math.fround(parents[0]?.x ?? 0))
    );
    expect(
      Arr.makeBy(6, (index) => Arr.take(cellAt(end, index), 2))
    ).toStrictEqual(
      Arr.map(daughters, ({ x, y }) => [Math.fround(x), Math.fround(y)])
    );
  });

  it("keeps the same cells where a generation does not change their number", () => {
    const plan = divisionPlan(3, 3, 300, 300);
    expect(plan).toHaveLength(3);
    expect(Arr.map(plan, ({ from, to }) => from === to)).toStrictEqual([
      true,
      true,
      true,
    ]);
  });
});
