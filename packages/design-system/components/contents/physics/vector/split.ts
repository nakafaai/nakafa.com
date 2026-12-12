/**
 * Where the labels of a vector drawn on a map and of its two components go,
 * so none of them touches an arrow or another label. The components are
 * drawn tip to tail from the vector's start: the east part along east, then
 * the north part up to the vector's tip, closing a right triangle.
 */

/** How far along the vector its own label stands, from its start to its tip. */
const ALONG = 0.62;

/**
 * Where the labels of a vector and of its two parts stand on the map, each
 * `gap` from its arrow: the east part's on the side of its arrow away from
 * the north part, the north part's on the side away from the vector's
 * start, and the vector's own on the side away from the corner where the
 * parts meet, past its middle toward its tip, clear of whatever marks its
 * start. A part shorter than `least` has no arrow
 * drawn, so its label is not shown.
 *
 * @param east - The vector's east part
 * @param north - The vector's north part
 * @param gap - How far each label stands from its arrow
 * @param least - The shortest part that is drawn
 */
export function splitLabels(
  east: number,
  north: number,
  gap: number,
  least: number
) {
  const size = Math.hypot(east, north);
  const side = east * north < 0 ? -1 : 1;
  const away = size === 0 ? 0 : (side * gap) / size;
  return {
    east: {
      east: east / 2,
      north: north < 0 ? gap : -gap,
      shown: Math.abs(east) >= least,
    },
    north: {
      east: east + (east < 0 ? -gap : gap),
      north: north / 2,
      shown: Math.abs(north) >= least,
    },
    whole: {
      east: east * ALONG - north * away,
      north: north * ALONG + east * away,
    },
  };
}
