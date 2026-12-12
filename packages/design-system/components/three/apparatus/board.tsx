import { RoundedBox } from "@react-three/drei";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { PrintFace } from "@repo/design-system/components/three/print/layer";
import type { Mark } from "@repo/design-system/components/three/print/sheet";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** How thick the board is, and how far its margin runs round the grid, in metres. */
const THICK = 0.018;
const MARGIN = 0.06;

/** The white of the grid's ink, a little warm, as chalk-white paint is. */
const GRID_INK = ROAD_COLORS.roadPaint;

/** How wide a line of the grid is, as a share of its square, and how much wider every fifth line stands. */
const LINE = 0.018;
const MAJOR = 2.2;

/** How wide the striped stick along the grid's left edge is, as a share of a square. */
const STICK = 0.32;

/** The feet the board stands on: how long they run front to back, and how tall they are. */
const FOOT = { long: 0.32, tall: 0.05, wide: 0.06 } as const;

/**
 * The marks of the grid: a line every `step` across the whole grid, every
 * fifth one bolder, and `stick` squares in from its left edge a stick
 * painted in bands one square tall, alternately red and white, as the metre
 * stick of a strobe photograph is.
 */
function gridMarks(
  wide: number,
  tall: number,
  step: number,
  stick: number
): Mark[] {
  const across = Math.round(wide / step);
  const up = Math.round(tall / step);
  const line = (index: number) => step * LINE * (index % 5 === 0 ? MAJOR : 1);
  const verticals = Arr.makeBy(across + 1, (index) => ({
    from: [index * step - wide / 2, -tall / 2] as const,
    ink: GRID_INK,
    kind: "line" as const,
    to: [index * step - wide / 2, tall / 2] as const,
    width: line(index),
  }));
  const levels = Arr.makeBy(up + 1, (index) => ({
    from: [-wide / 2, index * step - tall / 2] as const,
    ink: GRID_INK,
    kind: "line" as const,
    to: [wide / 2, index * step - tall / 2] as const,
    width: line(index),
  }));
  const bands = Arr.makeBy(up, (index) => ({
    at: [
      -wide / 2 + stick * step + (step * STICK) / 2,
      (index + 0.5) * step - tall / 2,
    ] as const,
    height: step,
    ink: index % 2 === 0 ? LABWARE_COLORS.leadRed : GRID_INK,
    kind: "band" as const,
    radius: 0,
    width: step * STICK,
  }));
  return [...verticals, ...levels, ...bands];
}

/**
 * The backdrop of a strobe photograph: a matt black board standing on two
 * feet on the floor, painted with a white grid of `step` squares whose lines
 * are bolder every fifth square, and a red and white metre stick standing
 * `stick` squares in from the left edge of the grid. The grid's lower left
 * corner is at the origin; the floor lies `floor` below it, and the board
 * faces +z.
 *
 * @param wide - How wide the grid is, in metres, a whole number of squares
 * @param tall - How tall the grid is, in metres, a whole number of squares
 * @param step - The side of one square of the grid
 * @param floor - How far below the grid's lower edge the floor is
 * @param stick - How many squares in from the grid's left edge the metre stick stands
 */
export function GridBoard({
  floor,
  step,
  stick,
  tall,
  wide,
}: {
  readonly floor: number;
  readonly step: number;
  readonly stick: number;
  readonly tall: number;
  readonly wide: number;
}) {
  const sheet = useMemo(
    () => ({
      height: tall,
      marks: gridMarks(wide, tall, step, stick),
      width: wide,
    }),
    [step, stick, tall, wide]
  );
  const high = tall + floor + MARGIN;
  const board = { high, wide: wide + 2 * MARGIN } as const;

  return (
    <group>
      <RoundedBox
        args={[board.wide, board.high, THICK]}
        castShadow
        position={[wide / 2, high / 2 - floor, -THICK / 2]}
        radius={0.004}
        receiveShadow
        smoothness={2}
      >
        <Matter color={INSTRUMENT_COLORS.caseShell} of="paint" />
      </RoundedBox>
      <group position={[wide / 2, tall / 2, 0.0005]}>
        <PrintFace sheet={sheet} stock="ink" />
      </group>
      {Arr.map([MARGIN, wide - MARGIN], (at) => (
        <RoundedBox
          args={[FOOT.wide, FOOT.tall, FOOT.long]}
          castShadow
          key={at}
          position={[at, FOOT.tall / 2 - floor, -THICK / 2]}
          radius={0.008}
          receiveShadow
          smoothness={2}
        >
          <Matter color={INSTRUMENT_COLORS.caseShell} of="paint" />
        </RoundedBox>
      ))}
    </group>
  );
}
