import { Array as Arr } from "effect";

/**
 * Dimensions of a solid-oak classroom desk, in metres. Its top face sits at
 * y = 0 so instruments laid on it rest directly at y = 0, while its steel
 * legs and rubber feet descend cleanly to y = -height.
 */
export const DESK = {
  /** Height of the recessed steel apron under the oak top. */
  apron: 0.045,
  /** Rubber foot pad height at the bottom of each leg. */
  foot: 0.012,
  /** Horizontal inset of each leg centre from the tabletop edges. */
  inset: 0.055,
  /** Radius of each tubular steel leg. */
  legRadius: 0.018,
  /** Corner rounding of the solid oak tabletop. */
  radius: 0.005,
  /** Thickness of the solid oak tabletop. */
  thick: 0.036,
} as const;

/**
 * Computes exact positions and spans for the oak tabletop, steel apron, four
 * steel legs, and rubber feet of a desk `width` wide, `depth` deep and
 * `height` tall, with its top surface at y = 0 and foot bottoms at y = -height.
 */
export function deskLayout({
  depth,
  height,
  width,
}: {
  readonly depth: number;
  readonly height: number;
  readonly width: number;
}) {
  const safeHeight = Math.max(height, DESK.thick + DESK.foot + 0.05);
  const legLength = safeHeight - DESK.thick - DESK.foot;
  const legX = Math.max(DESK.legRadius, width / 2 - DESK.inset);
  const legZ = Math.max(DESK.legRadius, depth / 2 - DESK.inset);
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const;

  return {
    apronCenterY: -DESK.thick - DESK.apron / 2,
    apronDepth: Math.max(0.04, depth - DESK.inset * 2),
    apronWidth: Math.max(0.04, width - DESK.inset * 2),
    footCenterY: -safeHeight + DESK.foot / 2,
    legCenterY: -DESK.thick - legLength / 2,
    legLength,
    legs: Arr.map(corners, ([sx, sz]) => [sx * legX, sz * legZ] as const),
    topCenterY: -DESK.thick / 2,
  };
}
