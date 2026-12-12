import { Array as Arr, Option } from "effect";

/** A place on the ground: across and along, in scene units. */
type Place = readonly [x: number, z: number];

/** The unit direction from one place to the next. */
function heading(from: Place, to: Place): Place {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
}

/**
 * The trail a moving thing leaves over a map of its ground, as the numbers
 * of a mesh: a flat ribbon `width` wide along `path`, two vertices at every
 * place, mitred at every bend so its width holds, every triangle facing up.
 * `along` is how far along the path each place lies, so a caller can draw
 * the trail only as far as the thing has gone.
 *
 * @param path - The places the trail passes, each apart from the next
 * @param width - How wide the ribbon is, in scene units
 */
export function trailRibbon(path: readonly Place[], width: number) {
  const last = path.length - 1;
  const headings = Arr.makeBy(last, (index) =>
    heading(path[index], path[index + 1])
  );
  const positions = new Float32Array(path.length * 6);
  const legs = Arr.makeBy(last, (index) =>
    Math.hypot(
      path[index + 1][0] - path[index][0],
      path[index + 1][1] - path[index][1]
    )
  );
  const along = Arr.scan(legs, 0, (travelled, leg) => travelled + leg);
  Arr.forEach(path, (place, index) => {
    const before = headings[Math.max(index - 1, 0)];
    const after = headings[Math.min(index, last - 1)];
    // The side of a bend is the mean of the sides of its two legs, stretched
    // so the ribbon keeps its width on both of them.
    const side = [-(before[1] + after[1]), before[0] + after[0]] as const;
    const stretch = width / (side[0] * side[0] + side[1] * side[1]);
    positions.set(
      [
        place[0] - side[0] * stretch,
        0,
        place[1] - side[1] * stretch,
        place[0] + side[0] * stretch,
        0,
        place[1] + side[1] * stretch,
      ],
      index * 6
    );
  });
  const indices = Arr.flatMap(
    Arr.makeBy(last, (index) => index * 2),
    (near) => [near, near + 1, near + 2, near + 2, near + 1, near + 3]
  );
  return { along, indices, positions };
}

/**
 * How many indices of a trail's mesh to draw so it reaches as far as
 * `distance` along its path: every whole leg up to there, none before the
 * first place is passed, and all of them once the end is reached.
 *
 * @param along - How far along the path each place lies, from `trailRibbon`
 * @param distance - How far the thing has gone along the path
 */
export function trailDrawn(along: readonly number[], distance: number) {
  return Arr.findLastIndex(along, (mark) => mark <= distance + 1e-9).pipe(
    Option.map((passed) => passed * 6),
    Option.getOrElse(() => 0)
  );
}
