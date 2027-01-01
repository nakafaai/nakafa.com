// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  GRAPH,
  graphPlace,
  graphSheet,
  ZOOM,
} from "@repo/design-system/components/contents/physics/measure/pendulum/plot";
import type { Mark } from "@repo/design-system/components/three/print/sheet";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";

/** The marks of one kind and one ink on a sheet. */
function marksOf(marks: readonly Mark[], kind: Mark["kind"], ink: string) {
  return Arr.filter(
    marks,
    (mark) => mark.kind === kind && "ink" in mark && mark.ink === ink
  );
}

/** The widest stroke among some marks. */
function widest(marks: readonly Mark[]) {
  return Arr.reduce(marks, 0, (most, mark) =>
    mark.kind === "line" ? Math.max(most, mark.width) : most
  );
}

describe("the graph of T squared against the measured length", () => {
  it("puts the origin on the left of the axis and the longest length at its right end", () => {
    const place = graphPlace(4, 0.01);
    const [originX, originY] = place(0, 0);
    const [endX] = place(1, 0);
    expect(originX).toBeGreaterThan(GRAPH.left);
    expect(originY).toBe(GRAPH.bottom);
    expect(endX).toBeCloseTo(GRAPH.right, 9);
    expect(place(1, 4 * 1.01 * 1.05)[1]).toBeCloseTo(GRAPH.top, 9);
  });

  it("draws the line of lengths to the top bold and marks both its intercepts", () => {
    const sheet = graphSheet(4, 0.01, "top");
    const pink = marksOf(sheet.marks, "line", PLOT_COLORS.pink);
    const teal = marksOf(sheet.marks, "line", PLOT_COLORS.teal);
    expect(sheet.width).toBe(GRAPH.width);
    expect(sheet.height).toBe(GRAPH.height);
    expect(pink).toHaveLength(2);
    expect(teal.length).toBeGreaterThan(pink.length);
    expect(widest(pink)).toBeGreaterThan(widest(teal));
    expect(marksOf(sheet.marks, "band", PLOT_COLORS.pink)).toHaveLength(2);
    expect(marksOf(sheet.marks, "band", PLOT_COLORS.teal)).toHaveLength(0);
  });

  it("draws the line of lengths to the centre bold through the origin of the magnified box", () => {
    const sheet = graphSheet(4, 0.01, "centre");
    const teal = marksOf(sheet.marks, "line", PLOT_COLORS.teal);
    const pink = marksOf(sheet.marks, "line", PLOT_COLORS.pink);
    const dots = marksOf(sheet.marks, "band", PLOT_COLORS.teal);
    expect(teal).toHaveLength(2);
    expect(widest(teal)).toBeGreaterThan(widest(pink));
    expect(dots).toHaveLength(1);
    const [dot] = dots;
    expect(dot?.kind === "band" ? dot.at[1] : 0).toBe(ZOOM.bottom);
  });
});
