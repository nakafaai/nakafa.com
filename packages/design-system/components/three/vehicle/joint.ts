/** A place in a part's own space, in metres. */
type Place = readonly [number, number, number];

/**
 * Where the middle joint of a two-bone limb lies, the knee between a hip and
 * a foot or the elbow between a shoulder and a hand: each bone keeps its
 * length, and the joint bends out toward `toward`, the way a knee points
 * ahead and an elbow out and back. A reach longer than the two bones
 * straightens the limb along the line to its end.
 *
 * @param root - The joint the limb hangs from: the hip or the shoulder
 * @param end - Where the limb ends: the foot or the hand
 * @param upper - The length of the bone from the root to the middle joint
 * @param lower - The length of the bone from the middle joint to the end
 * @param toward - The direction the middle joint bends out to
 */
export function jointAt(
  root: Place,
  end: Place,
  upper: number,
  lower: number,
  toward: Place
): Place {
  const reach = [end[0] - root[0], end[1] - root[1], end[2] - root[2]] as const;
  const span = Math.hypot(...reach);
  const along = [reach[0] / span, reach[1] / span, reach[2] / span] as const;
  const clamped = Math.min(span, upper + lower);
  const ahead =
    (upper * upper - lower * lower + clamped * clamped) / (2 * clamped);
  const out = Math.sqrt(Math.max(upper * upper - ahead * ahead, 0));
  const lean =
    toward[0] * along[0] + toward[1] * along[1] + toward[2] * along[2];
  const side = [
    toward[0] - lean * along[0],
    toward[1] - lean * along[1],
    toward[2] - lean * along[2],
  ] as const;
  const width = Math.hypot(...side) || 1;
  return [
    root[0] + along[0] * ahead + (side[0] / width) * out,
    root[1] + along[1] * ahead + (side[1] / width) * out,
    root[2] + along[2] * ahead + (side[2] / width) * out,
  ];
}
