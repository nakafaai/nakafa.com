import type {
  Mark,
  Sheet,
} from "@repo/design-system/components/three/print/sheet";
import { getColor } from "@repo/design-system/lib/color";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";

/**
 * The graph sheet of the pendulum lab: T² against the measured length l,
 * drawn on graph paper. The line of lengths measured to the centre of the
 * bob runs through the origin; the line of lengths measured to its top runs
 * parallel to it, shifted left by the bob's radius. Near the origin the
 * shift is too small to see, so a box there is drawn again, magnified, in
 * the empty upper left of the sheet, where both intercepts of the chosen
 * line stand out as dots.
 */

/** Where the lengths are measured to: the top of the bob, or its centre. */
export const MeasureSchema = Schema.Literals(["top", "centre"]);
type Measure = typeof MeasureSchema.Type;

/** The longest length the graph shows, in metres. */
const LONGEST = 1;

/** The sheet, in millimetres: its size and the ends of its axes. */
export const GRAPH = {
  bottom: -118,
  height: 286,
  left: -174,
  right: 178,
  top: 120,
  width: 400,
} as const;

/** The magnified box, in millimetres: its corners on the sheet. */
export const ZOOM = { bottom: 8, left: -158, right: -26, top: 112 } as const;

/** How far either side of the origin the magnified box reaches, in bob radii. */
const NEAR = 3;

/** The pitch of the fine and the bold lines of the graph paper, in millimetres. */
const GRID = { bold: 10, fine: 2 } as const;

/** How thick a line is drawn: the chosen line, the other one, and an axis. */
const STROKE = { axis: 1.6, chosen: 5.2, other: 3 } as const;

/** The radius of an intercept dot, in millimetres. */
const DOT = 5.5;

/** The ink of each line: lengths to the top in pink, to the centre in teal. */
const INK = { centre: PLOT_COLORS.teal, top: PLOT_COLORS.pink } as const;

/** One dash of the line that is not chosen, and the gap after it, in millimetres. */
const DASH = { gap: 3.2, long: 5 } as const;

/** A straight stroke from one place to another. */
function stroke(
  from: readonly [number, number],
  to: readonly [number, number],
  ink: string,
  width: number
): Mark {
  return { from, ink, kind: "line", to, width };
}

/**
 * A dashed stroke from one place to another: the line the lengths are not
 * measured to, drawn so it reads as the other line at a glance.
 */
function dashed(
  from: readonly [number, number],
  to: readonly [number, number],
  ink: string,
  width: number
): readonly Mark[] {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const count = Math.ceil(long / (DASH.long + DASH.gap));
  const at = (distance: number) => {
    const share = Math.min(distance, long) / long;
    return [
      from[0] + (to[0] - from[0]) * share,
      from[1] + (to[1] - from[1]) * share,
    ] as const;
  };
  return Arr.makeBy(count, (index) => {
    const start = index * (DASH.long + DASH.gap);
    return stroke(at(start), at(start + DASH.long), ink, width);
  });
}

/** A round dot at one place. */
function dot(at: readonly [number, number], ink: string): Mark {
  return {
    at,
    height: DOT * 2,
    ink,
    kind: "band",
    radius: DOT,
    width: DOT * 2,
  };
}

/** The ruling of the graph paper over the whole sheet: fine lines, and every fifth bold. */
function ruling(): readonly Mark[] {
  const across = Math.floor(GRAPH.width / 2 / GRID.fine);
  const along = Math.floor(GRAPH.height / 2 / GRID.fine);
  const ink = (step: number) =>
    (step * GRID.fine) % GRID.bold === 0
      ? getColor("SLATE", 400)
      : getColor("SLATE", 300);
  const width = (step: number) =>
    (step * GRID.fine) % GRID.bold === 0 ? 0.42 : 0.2;
  return [
    ...Arr.map(Arr.range(-across, across), (step) =>
      stroke(
        [step * GRID.fine, -GRAPH.height / 2],
        [step * GRID.fine, GRAPH.height / 2],
        ink(step),
        width(step)
      )
    ),
    ...Arr.map(Arr.range(-along, along), (step) =>
      stroke(
        [-GRAPH.width / 2, step * GRID.fine],
        [GRAPH.width / 2, step * GRID.fine],
        ink(step),
        width(step)
      )
    ),
  ];
}

/**
 * Where a length and a squared period stand on the sheet's main graph, in
 * millimetres, for lines of one `gradient` and a bob of one `radius`.
 *
 * @param gradient - The gradient of the T² against l line, in s² m⁻¹
 * @param radius - The radius of the bob, in metres
 */
export function graphPlace(gradient: number, radius: number) {
  const shift = radius * 2.5;
  const highest = gradient * (LONGEST + radius) * 1.05;
  return (length: number, squared: number) =>
    [
      GRAPH.left +
        ((length + shift) / (LONGEST + shift)) * (GRAPH.right - GRAPH.left),
      GRAPH.bottom + (squared / highest) * (GRAPH.top - GRAPH.bottom),
    ] as const;
}

/**
 * Where a length and a squared period stand inside the magnified box, in
 * millimetres: it shows `NEAR` radii either side of the origin.
 */
function zoomPlace(gradient: number, radius: number) {
  const near = radius * NEAR;
  return (length: number, squared: number) =>
    [
      ZOOM.left + ((length + near) / (2 * near)) * (ZOOM.right - ZOOM.left),
      ZOOM.bottom +
        (squared / (gradient * near * 2)) * (ZOOM.top - ZOOM.bottom),
    ] as const;
}

/**
 * The two lines and the axes in one frame of the sheet, the main graph or
 * the magnified box, reaching from `from` to `to` in metres along l.
 */
function lines(
  place: (length: number, squared: number) => readonly [number, number],
  measure: Measure,
  gradient: number,
  radius: number,
  reach: { readonly from: number; readonly to: number }
): readonly Mark[] {
  const draw = (
    line: Measure,
    from: readonly [number, number],
    to: readonly [number, number]
  ) =>
    line === measure
      ? [stroke(from, to, INK[line], STROKE.chosen)]
      : dashed(from, to, INK[line], STROKE.other);
  const centre = draw(
    "centre",
    place(0, 0),
    place(reach.to, gradient * reach.to)
  );
  const top = draw(
    "top",
    place(-radius, 0),
    place(reach.to, gradient * (reach.to + radius))
  );
  const axes = [
    stroke(
      place(reach.from, 0),
      place(reach.to, 0),
      INSTRUMENT_COLORS.scaleInk,
      STROKE.axis
    ),
    stroke(
      place(0, 0),
      place(0, gradient * reach.to * 1.05 + gradient * radius),
      INSTRUMENT_COLORS.scaleInk,
      STROKE.axis
    ),
  ];
  return measure === "top"
    ? [...axes, ...centre, ...top]
    : [...axes, ...top, ...centre];
}

/**
 * The graph sheet for lines of one `gradient` and a bob of one `radius`,
 * with the line of the lengths `measure` picks drawn bold and the other
 * pale. The magnified box marks where the chosen line cuts each axis.
 *
 * @param gradient - The gradient of the T² against l line, in s² m⁻¹
 * @param radius - The radius of the bob, in metres
 * @param measure - Where the lengths are measured to
 */
export function graphSheet(
  gradient: number,
  radius: number,
  measure: Measure
): Sheet {
  const main = graphPlace(gradient, radius);
  const zoom = zoomPlace(gradient, radius);
  const near = radius * NEAR;
  const [boxLeft, boxBottom] = main(-near, 0);
  const [boxRight, boxTop] = main(near, gradient * near * 2);
  const cuts =
    measure === "top"
      ? [
          dot(zoom(-radius, 0), PLOT_COLORS.pink),
          dot(zoom(0, gradient * radius), PLOT_COLORS.pink),
        ]
      : [dot(zoom(0, 0), PLOT_COLORS.teal)];
  return {
    ground: INSTRUMENT_COLORS.sheet,
    height: GRAPH.height,
    marks: [
      ...ruling(),
      ...lines(main, measure, gradient, radius, {
        from: -radius * 2.5,
        to: LONGEST,
      }),
      {
        at: [(boxLeft + boxRight) / 2, (boxBottom + boxTop) / 2],
        height: boxTop - boxBottom + 1,
        ink: INSTRUMENT_COLORS.scaleInk,
        kind: "frame",
        line: 0.35,
        radius: 0.4,
        width: boxRight - boxLeft + 1,
      },
      stroke(
        [boxLeft, boxTop],
        [ZOOM.left, ZOOM.bottom],
        getColor("SLATE", 600),
        0.6
      ),
      stroke(
        [boxRight, boxTop],
        [ZOOM.right, ZOOM.bottom],
        getColor("SLATE", 600),
        0.6
      ),
      {
        at: [(ZOOM.left + ZOOM.right) / 2, (ZOOM.bottom + ZOOM.top) / 2],
        height: ZOOM.top - ZOOM.bottom,
        ink: INSTRUMENT_COLORS.sheet,
        kind: "band",
        radius: 1.2,
        width: ZOOM.right - ZOOM.left,
      },
      ...lines(zoom, measure, gradient, radius, { from: -near, to: near }),
      ...cuts,
      {
        at: [(ZOOM.left + ZOOM.right) / 2, (ZOOM.bottom + ZOOM.top) / 2],
        height: ZOOM.top - ZOOM.bottom,
        ink: INSTRUMENT_COLORS.scaleInk,
        kind: "frame",
        line: 0.45,
        radius: 1.2,
        width: ZOOM.right - ZOOM.left,
      },
    ],
    width: GRAPH.width,
  };
}
