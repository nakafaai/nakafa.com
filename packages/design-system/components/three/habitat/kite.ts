import { Array as Arr } from "effect";
import type { ColorRepresentation } from "three";
import { BufferGeometry, Color, Float32BufferAttribute } from "three";

/**
 * The kite of an orienteering control: three square faces of cloth hung
 * round a triangle, so a runner sees one face from any side, each face cut
 * on its diagonal into a white half over an orange half. Its top edge lies
 * at the origin's height and its middle on the vertical axis.
 */

/** How wide and how tall each face of the kite is, in metres, as the sport's rules set it. */
export const KITE_SIDE = 0.3;

/** How far each corner of the kite's triangle lies from its middle, in metres. */
const CORNER = KITE_SIDE / Math.sqrt(3);

/** The corners of the kite's triangle round its middle, east and south in metres. */
export function kiteCorners() {
  return Arr.map(
    [0, 1, 2],
    (corner) =>
      [
        CORNER * Math.cos((corner * 2 * Math.PI) / 3),
        CORNER * Math.sin((corner * 2 * Math.PI) / 3),
      ] as const
  );
}

/**
 * The kite as one mesh with its colours in its vertices: on each face the
 * triangle over the diagonal from the face's top left to its bottom right
 * is white and the one under it orange.
 *
 * @param white - The white half's colour
 * @param orange - The orange half's colour
 */
export function kiteGeometry(
  white: ColorRepresentation,
  orange: ColorRepresentation
) {
  const corners = kiteCorners();
  const light = new Color(white);
  const bright = new Color(orange);
  const faces = Arr.map(corners, (left, index) => {
    const right = Arr.getUnsafe(corners, (index + 1) % corners.length);
    const topLeft = [left[0], 0, left[1]] as const;
    const topRight = [right[0], 0, right[1]] as const;
    const footLeft = [left[0], -KITE_SIDE, left[1]] as const;
    const footRight = [right[0], -KITE_SIDE, right[1]] as const;
    return {
      colors: [
        ...Arr.flatMap([0, 1, 2], () => [light.r, light.g, light.b]),
        ...Arr.flatMap([0, 1, 2], () => [bright.r, bright.g, bright.b]),
      ],
      points: [
        ...topLeft,
        ...topRight,
        ...footRight,
        ...topLeft,
        ...footRight,
        ...footLeft,
      ],
    };
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      Arr.flatMap(faces, (face) => face.points),
      3
    )
  );
  geometry.setAttribute(
    "color",
    new Float32BufferAttribute(
      Arr.flatMap(faces, (face) => face.colors),
      3
    )
  );
  geometry.computeVertexNormals();
  return geometry;
}
