import { Array as Arr } from "effect";

/**
 * A one-bay tube-and-fitting scaffold tower at its real size in metres, as
 * a building site puts one up to lift loads onto a working deck: four
 * standards of 48.3 mm steel tube on base plates, ledgers along x and
 * transoms along z at each lift, a guard rail and a mid rail over the deck,
 * and a diagonal brace up each side. The foot of its -x, -z standard is on
 * the origin and the tower stands on y = 0.
 */

/** One length of tube, from one end to the other, in metres. */
type Tube = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
];

/** The outside radius of scaffold tube, 48.3 mm across. */
export const TUBE = 0.024_15;

/** The width and thickness of a scaffold board, and the gap between two, in metres. */
export const BOARD = { gap: 0.012, thick: 0.038, wide: 0.225 } as const;

/** The tower's plan, along x and along z, and how tall its standards stand. */
export const BAY = { deep: 1.3, tall: 6.5, wide: 1.8 } as const;

/** The heights of the lifts: where ledgers and transoms run round the tower. */
const LIFTS = [0.15, 2.1, 4.05] as const;

/** How high the mid rail and the guard rail stand over the deck. */
const RAILS = [0.5, 1] as const;

/** How high the head ring stands over the deck, where a hoist's arm rests on it. */
export const HEAD = 1.3;

/** The four corners of the tower's plan, as x and z. */
const CORNERS = [
  [0, 0],
  [BAY.wide, 0],
  [BAY.wide, BAY.deep],
  [0, BAY.deep],
] as const;

/** The two tubes that run round the tower at height `y`: ledgers along x, then transoms along z. */
function ring(y: number): readonly Tube[] {
  return [
    [
      [0, y, 0],
      [BAY.wide, y, 0],
    ],
    [
      [0, y, BAY.deep],
      [BAY.wide, y, BAY.deep],
    ],
    [
      [0, y, 0],
      [0, y, BAY.deep],
    ],
    [
      [BAY.wide, y, 0],
      [BAY.wide, y, BAY.deep],
    ],
  ];
}

/** How far under the deck's walking surface the ring that carries its boards runs: a board and a tube's radius. */
export function bearerOf(deck: number) {
  return deck - BOARD.thick - TUBE;
}

/**
 * Every tube of a tower whose deck's walking surface is `deck` metres up:
 * the standards, a ring at each lift and under the deck's boards, the two
 * rails over the deck on every side but the one the load comes in over
 * (+x), a full head ring for a hoist's arm, and a brace across two sides
 * from the foot to the deck.
 */
export function towerTubes(deck: number): readonly Tube[] {
  const standards = Arr.map(
    CORNERS,
    ([x, z]): Tube => [
      [x, 0, z],
      [x, BAY.tall, z],
    ]
  );
  const lifts = Arr.flatMap(
    Arr.filter(LIFTS, (lift) => lift < bearerOf(deck) - 0.3),
    ring
  );
  const rails = Arr.flatMap(RAILS, (rail) => Arr.take(ring(deck + rail), 3));
  const braces: readonly Tube[] = [
    [
      [0, LIFTS[0], 0],
      [BAY.wide, bearerOf(deck), 0],
    ],
    [
      [0, LIFTS[0], BAY.deep],
      [0, bearerOf(deck), 0],
    ],
  ];
  return [
    ...standards,
    ...lifts,
    ...ring(bearerOf(deck)),
    ...rails,
    ...ring(deck + HEAD),
    ...braces,
  ];
}

/** Where the middle of each board of the deck lies across the tower, along z. */
export function deckBoards() {
  const count = Math.floor((BAY.deep - TUBE * 2) / (BOARD.wide + BOARD.gap));
  const span = count * BOARD.wide + (count - 1) * BOARD.gap;
  const first = (BAY.deep - span) / 2 + BOARD.wide / 2;
  return Arr.makeBy(count, (board) => first + board * (BOARD.wide + BOARD.gap));
}
