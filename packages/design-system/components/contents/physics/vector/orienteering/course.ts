import { clearOf } from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import type { Marks } from "@repo/design-system/components/contents/physics/vector/orienteering/marks";
import { markVector } from "@repo/design-system/components/contents/physics/vector/orienteering/marks";
import {
  chanceAt,
  gradientAt,
} from "@repo/design-system/components/three/field/noise";
import { Array as Arr, Schema } from "effect";

/**
 * The orienteering course laid out in a park: where the start and the
 * controls stand, every arrow a view of the card can draw between them, where
 * each mark's letter stands clear of those arrows, and where the park's
 * trees grow without standing in the way of a run or an arrow. Places are in
 * metres east and north of the start O.
 */

/** A place in the park, in metres east and north of the start. */
const PlaceSchema = Schema.Struct({
  east: Schema.Finite,
  north: Schema.Finite,
});
export type Place = typeof PlaceSchema.Type;

/** The start O. */
const START: Place = { east: 0, north: 0 };

/** The start and the three controls, in that order. */
export function coursePlaces(marks: Marks) {
  return [START, marks.a, marks.b, marks.c] as const;
}

/** Where the arrow drawn again from C ends: C moved by the vector from A to B. */
export function copyTip(marks: Marks): Place {
  const { east, north } = markVector(marks.a, marks.b);
  return { east: marks.c.east + east, north: marks.c.north + north };
}

/**
 * Every arrow any view draws, as its two ends: the positions of A and of B
 * from the start, the leg between A and B either way, and the same leg drawn
 * again from C.
 */
export function courseSegments(marks: Marks) {
  return [
    [START, marks.a],
    [START, marks.b],
    [marks.a, marks.b],
    [marks.c, copyTip(marks)],
  ] as const;
}

/**
 * Where a mark's letter stands: `gap` from the mark, against the mean
 * direction of the arrows that leave or reach it, so the letter touches none
 * of them. A mark no arrow touches, or one whose arrows pull equally every
 * way, takes its letter to the north-west.
 *
 * @param at - The mark
 * @param toward - The far ends of the arrows that touch it
 * @param gap - How far the letter stands from the mark
 */
export function letterSpot(
  at: Place,
  toward: readonly Place[],
  gap: number
): Place {
  const pull = Arr.reduce(toward, { east: 0, north: 0 }, (sum, end) => {
    const east = end.east - at.east;
    const north = end.north - at.north;
    const size = Math.hypot(east, north);
    return size === 0
      ? sum
      : { east: sum.east + east / size, north: sum.north + north / size };
  });
  const size = Math.hypot(pull.east, pull.north);
  if (size < 1e-6) {
    return {
      east: at.east - gap * Math.SQRT1_2,
      north: at.north + gap * Math.SQRT1_2,
    };
  }
  return {
    east: at.east - (gap * pull.east) / size,
    north: at.north - (gap * pull.north) / size,
  };
}

/**
 * How far a label's middle must stand straight off an arrow's middle so a box
 * `width` by `height` round the label clears the arrow by `margin`: the
 * reach of the box toward the arrow's side, as the arrow lies on the map. A
 * label beside a north arrow needs half its width, beside an east arrow
 * half its height.
 *
 * @param from - Where the arrow starts
 * @param to - Where it ends
 * @param box - The label's width and height and the room it keeps, in metres
 */
export function labelGap(
  from: Place,
  to: Place,
  box: {
    readonly height: number;
    readonly margin: number;
    readonly width: number;
  }
) {
  const east = to.east - from.east;
  const north = to.north - from.north;
  const size = Math.hypot(east, north);
  if (size === 0) {
    return box.margin + box.height / 2;
  }
  return (
    box.margin +
    (Math.abs(north / size) * box.width) / 2 +
    (Math.abs(east / size) * box.height) / 2
  );
}

/**
 * The trees of the park round the course: clumps of broadleaf trees on a
 * jittered lattice over `area`, each of them `room` metres plus its own
 * half spread clear of every arrow and every mark, so no run and no arrow
 * passes through a crown.
 *
 * @param marks - The controls
 * @param area - Where trees may grow, east and north from least to most
 * @param room - How far every crown keeps from the arrows and the marks
 */
export function parkTrees(
  marks: Marks,
  area: {
    readonly east: readonly [number, number];
    readonly north: readonly [number, number];
  },
  room: number
) {
  const step = 13;
  const columns = Math.floor((area.east[1] - area.east[0]) / step);
  const rows = Math.floor((area.north[1] - area.north[0]) / step);
  const segments = [
    ...courseSegments(marks),
    ...Arr.map(coursePlaces(marks), (place) => [place, place] as const),
  ];
  const lattice = Arr.flatMap(Arr.range(0, columns), (column) =>
    Arr.map(Arr.range(0, rows), (row) => ({
      east:
        area.east[0] + (column + 0.2 + 0.6 * chanceAt(column, row, 43)) * step,
      north:
        area.north[0] + (row + 0.2 + 0.6 * chanceAt(column, row, 47)) * step,
      spread: 8 + 6 * chanceAt(column, row, 41),
    }))
  );
  return Arr.filter(
    lattice,
    (tree) =>
      gradientAt((tree.east + 900) / 45, (tree.north + 900) / 45, 64, 64, 53) >
        0.47 && clearOf(tree, room + tree.spread / 2, segments)
  );
}
