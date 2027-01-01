import { Array as Arr, Schema } from "effect";

/**
 * A pitched roof laid in clay pantiles. Each course of tiles is one wavy
 * sheet: the pantiles' S-curves side by side across the roof, its butt end
 * standing a tile's thickness proud of the course below it, and its head
 * lapped under the course above. Lengths are in metres.
 */
export const TILE = {
  /** How far each course shows below the one above it. */
  exposure: 0.3,
  /** How far each course runs on under the one above it. */
  lap: 0.07,
  /** How far a pantile's roll stands above its pan. */
  rise: 0.032,
  /** How thick a tile's butt end is. */
  thick: 0.016,
  /** The width of one pantile, roll and pan. */
  wave: 0.27,
} as const;

/** How high above the slope's frame the tiles' top stands, where whatever rests on the roof is set. */
export const TILE_TOP = TILE.rise + TILE.thick * 1.2;

/** The depth of the rafters and battens that lift the tiles above the wall plate, in metres. */
export const RAFTERS = 0.16;

/** A house's walls and roof: how deep it is, how high its walls stand, and the roof's pitch (radians) and overhang. */
const HouseSchema = Schema.Struct({
  depth: Schema.Finite,
  overhang: Schema.Finite,
  pitch: Schema.Finite,
  walls: Schema.Finite,
});
type House = typeof HouseSchema.Type;

/**
 * The size of a house's pitched roof: the height of its wall plate and of
 * its ridge above the ground, how high the ridge rises over the plate, and
 * how long each slope runs from the eave to the ridge.
 */
export function roofSpan(house: House) {
  const plate = house.walls + RAFTERS;
  const rise = (house.depth / 2) * Math.tan(house.pitch);
  return {
    length: (house.depth / 2 + house.overhang) / Math.cos(house.pitch),
    plate,
    ridge: plate + rise,
    rise,
  };
}

/**
 * Where a point given in the front slope's frame (the ridge on its origin,
 * +z down to the eave, +y out of the roof) stands in the house's own frame.
 */
export function onSlope(
  house: House,
  point: readonly [x: number, y: number, z: number]
) {
  const { ridge } = roofSpan(house);
  const cos = Math.cos(house.pitch);
  const sin = Math.sin(house.pitch);
  return [
    point[0],
    ridge + point[1] * cos - point[2] * sin,
    point[1] * sin + point[2] * cos,
  ] as const;
}

/** The height of a course's surface `across` metres from its edge: pan at 0, roll at the top of each wave. */
export function tileHeight(across: number) {
  return (TILE.rise / 2) * (1 - Math.cos((2 * Math.PI * across) / TILE.wave));
}

/**
 * The vertices and triangles of one course `width` metres long, its butt end
 * on z = 0 and its head up the slope toward −z: a skirt down the butt end,
 * then the wavy top back to the lap. Positions are x, y, z; texture
 * coordinates run across and up the course; `sides` vertices draw each wave.
 */
export function courseGrid(width: number, sides: number) {
  const columns = Math.max(1, Math.round((width / TILE.wave) * sides));
  const depth = TILE.exposure + TILE.lap;
  const rows = [
    { drop: TILE.thick, z: 0 },
    { drop: 0, z: 0 },
    { drop: 0, z: 0 },
    { drop: 0, z: -depth * 0.5 },
    { drop: 0, z: -depth },
  ] as const;
  const positions = Arr.flatMap(rows, (row) =>
    Arr.flatMap(Arr.range(0, columns), (column) => {
      const x = (column / columns - 0.5) * width;
      return [x, tileHeight(x + width / 2) - row.drop, row.z];
    })
  );
  const uvs = Arr.flatMap(rows, (row, index) =>
    Arr.flatMap(Arr.range(0, columns), (column) => [
      (column / columns) * (width / TILE.wave),
      index === 0 ? 0 : (TILE.thick - row.z) / depth,
    ])
  );
  const stride = columns + 1;
  const indices = Arr.flatMap([0, 2, 3] as const, (row) =>
    Arr.flatMap(Arr.range(0, columns - 1), (column) => {
      const near = row * stride + column;
      const far = near + stride;
      return [near, near + 1, far, far, near + 1, far + 1];
    })
  );
  return { indices, positions, uvs };
}

/**
 * The courses of one roof slope `length` metres from eave to ridge, as the
 * distances of their butt ends up the slope from the eave: the first at the
 * eave, each next one an exposure higher, the last tucked under the ridge,
 * and a slope shorter than one course takes a single course at the eave.
 */
export function courseSteps(length: number) {
  const count = Math.max(1, Math.ceil(length / TILE.exposure));
  return Arr.map(Arr.range(0, count - 1), (course) =>
    Math.max(0, Math.min(course * TILE.exposure, length - TILE.exposure))
  );
}
