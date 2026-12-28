/**
 * Where a wisp carried by a steady wind stands over a square of air, and how
 * much of it shows. The wind carries it from where it started; when it
 * leaves the square on one side it comes back in on the other, as the next
 * wisp of an endless stream would, and it thins to nothing as it nears an
 * edge, so no wisp is ever seen to jump.
 */

/**
 * Where a wisp stands along one side of the square: its start carried by
 * `travel`, brought back into the square from `-half` to `half`.
 *
 * @param start - Where it started, from the square's middle
 * @param travel - How far the wind has carried it since
 * @param half - Half the square's side
 */
export function driftAt(start: number, travel: number, half: number) {
  const side = 2 * half;
  return ((((start + travel + half) % side) + side) % side) - half;
}

/**
 * How much of a wisp shows at a place, from 1 well inside the square to 0
 * at its edge: it thins over the last `fade` before each edge.
 *
 * @param x - Where it stands across the square, from its middle
 * @param z - Where it stands along the square, from its middle
 * @param half - Half the square's side
 * @param fade - Over how much of the way to the edge it thins
 */
export function driftShown(x: number, z: number, half: number, fade: number) {
  return Math.max(
    0,
    Math.min(1, (half - Math.abs(x)) / fade, (half - Math.abs(z)) / fade)
  );
}
