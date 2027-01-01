import { faces } from "@repo/design-system/components/three/organism/budget";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type {
  Loft,
  Station,
} from "@repo/design-system/components/three/organism/loft";
import { loftBody } from "@repo/design-system/components/three/organism/loft";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr } from "effect";
import { Color } from "three";

/** Where the shophouses' fronts stand, in metres behind the fountain, across the lawn from the square. */
export const FRONTAGE = -32;

/** How deep each shophouse runs back from its front, and the height of one storey, in metres. */
const DEEP = 11;
const STOREY = 3.4;

/**
 * The terrace of shophouses along the far side of the square, from west to
 * east: where each one's middle stands, how wide it is, how many storeys
 * it rises, its plaster, and whether its roof is terracotta tile or zinc.
 */
const ROW = [
  {
    plaster: TOWN_COLORS.plasterCream,
    storeys: 2,
    tile: true,
    wide: 8,
    x: -32,
  },
  {
    plaster: TOWN_COLORS.plasterSage,
    storeys: 3,
    tile: false,
    wide: 7,
    x: -24.5,
  },
  {
    plaster: TOWN_COLORS.plasterWhite,
    storeys: 2,
    tile: true,
    wide: 9,
    x: -16.5,
  },
  {
    plaster: TOWN_COLORS.plasterOchre,
    storeys: 2,
    tile: true,
    wide: 7,
    x: -8.5,
  },
  { plaster: TOWN_COLORS.plasterRose, storeys: 3, tile: true, wide: 8, x: -1 },
  {
    plaster: TOWN_COLORS.plasterCream,
    storeys: 2,
    tile: false,
    wide: 7,
    x: 6.5,
  },
  {
    plaster: TOWN_COLORS.plasterWhite,
    storeys: 3,
    tile: true,
    wide: 9,
    x: 14.5,
  },
  { plaster: TOWN_COLORS.plasterSage, storeys: 2, tile: true, wide: 8, x: 23 },
  {
    plaster: TOWN_COLORS.plasterOchre,
    storeys: 2,
    tile: false,
    wide: 8,
    x: 31,
  },
] as const;

/** Paints a whole part one colour. */
function plain(color: string): Loft["paint"] {
  const ink = new Color(color);
  return (_along, _around, paint) => {
    paint.copy(ink);
  };
}

/**
 * A block lofted upward from `base` to `top`, `wide` across x and `deep`
 * across z at each of its levels, nearly square in section. Its ends close
 * a little past `base` and `top`, where the ground or a roof hides them.
 */
function block(
  levels: readonly (readonly [height: number, wide: number, deep: number])[],
  centre: readonly [x: number, z: number],
  paint: Loft["paint"],
  detail: number
): Form {
  const stations = Arr.map(
    levels,
    ([height, wide, deep]): Station => ({
      centre: [centre[0], height, centre[1]],
      tall: deep / 2,
      wide: wide / 2,
    })
  );
  return loftBody({
    along: faces(Math.max(8, levels.length * 3), detail),
    around: faces(40, detail),
    belly: 0,
    lump: 0,
    paint,
    relief: () => 0,
    seed: 3,
    square: 14,
    stations,
    up: [0, 0, 1],
  });
}

/**
 * One shophouse facing +z with its front at `FRONTAGE`: plastered walls,
 * a gable roof whose ridge runs along the street, a dark shop front with a
 * rolled shutter on the ground floor, and three windows on each floor
 * above.
 */
function shophouse(house: (typeof ROW)[number], detail: number): Form[] {
  const high = house.storeys * STOREY + 0.6;
  const middle = [house.x, FRONTAGE - DEEP / 2] as const;
  const walls = block(
    [
      [-1.2, 0, 0],
      [-0.8, house.wide, DEEP],
      [-0.4, house.wide, DEEP],
      [0, house.wide, DEEP],
      [high, house.wide, DEEP],
      [high + 0.15, house.wide * 0.9, DEEP * 0.85],
      [high + 0.5, 0, 0],
    ],
    middle,
    plain(house.plaster),
    detail
  );
  const ridge = high + 2.4;
  const roof = block(
    [
      [high - 0.6, 0, 0],
      [high - 0.3, house.wide - 0.4, DEEP - 0.4],
      [high, house.wide + 0.5, DEEP + 1.2],
      [ridge, house.wide + 0.5, 0.2],
      [ridge + 0.05, 0, 0],
    ],
    middle,
    plain(house.tile ? TOWN_COLORS.roofTerracotta : TOWN_COLORS.roofZinc),
    detail
  );
  const shop = block(
    [
      [-0.2, 0, 0],
      [0.05, house.wide * 0.7, 0.16],
      [2.6, house.wide * 0.7, 0.16],
      [2.85, 0, 0],
    ],
    [house.x, FRONTAGE],
    plain(TOWN_COLORS.shutter),
    detail
  );
  const windows = Arr.flatMap(Arr.range(1, house.storeys - 1), (storey) =>
    Arr.map([-1, 0, 1], (column) => {
      const sill = storey * STOREY + 0.9;
      return block(
        [
          [sill - 0.1, 0, 0],
          [sill, 1.1, 0.14],
          [sill + 1.5, 1.1, 0.14],
          [sill + 1.6, 0, 0],
        ],
        [house.x + (column * house.wide) / 3.2, FRONTAGE],
        plain(TOWN_COLORS.windowGlass),
        detail
      );
    })
  );
  return [walls, roof, shop, ...windows];
}

/** The terrace of shophouses along the far side of the square, as the parts of one body. */
export function rowForms(detail: number): readonly Form[] {
  return Arr.flatMap(ROW, (house) => shophouse(house, detail));
}
