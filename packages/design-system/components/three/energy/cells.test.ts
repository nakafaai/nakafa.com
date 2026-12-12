import { describe, expect, it } from "@effect/vitest";
import {
  busbarShares,
  cellPlaces,
  laminateSize,
  PANEL,
  panelSize,
} from "@repo/design-system/components/three/energy/cells";

describe("panelSize", () => {
  it("builds a 60-cell module about one metre by 1.65 m and 1.6 m² in area", () => {
    const { length, width } = panelSize();
    expect(width).toBeCloseTo(0.999, 3);
    expect(length).toBeCloseTo(1.635, 3);
    expect(length * width).toBeCloseTo(1.63, 2);
    expect(laminateSize().width).toBeCloseTo(width - 2 * PANEL.rim, 9);
  });
});

describe("cellPlaces", () => {
  it("lays sixty cells row by row inside the backsheet border", () => {
    const places = cellPlaces();
    expect(places).toHaveLength(60);
    const { length, width } = laminateSize();
    expect(places[0]).toEqual({
      column: 0,
      row: 0,
      u: PANEL.border / width,
      v: PANEL.border / length,
    });
    const last = places[59];
    expect(last?.column).toBe(5);
    expect(last?.row).toBe(9);
    expect((last?.u ?? 0) + PANEL.cell / width).toBeCloseTo(
      1 - PANEL.border / width,
      9
    );
  });
});

describe("busbarShares", () => {
  it("spaces five busbars evenly across a cell", () => {
    expect(busbarShares()).toEqual([0.1, 0.3, 0.5, 0.7, 0.9]);
  });
});
