import { Schema } from "effect";

/**
 * The joints of a person pulling on a rope in a tug of war, at real size in
 * metres: facing +x toward the rope's middle, leaning back against the pull
 * with the front leg braced straight and the back knee bent, both hands
 * closed on the rope. The rope runs along x at the origin's side, at
 * `ROPE_HEIGHT` over the ground, and the body stands `aside` metres off it
 * toward +z, so a team can stand on alternate sides of one rope.
 */

/** A joint's place, in metres. */
const JointSchema = Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]);
export type Joint = typeof JointSchema.Type;

/** How high the rope runs over the ground, in metres: at the waist of a grown puller. */
export const ROPE_HEIGHT = 1;

/** How far the shoulders stand apart, and the hips, in metres. */
const SHOULDERS = 0.38;
const HIPS = 0.2;

/** How long the trunk runs from the hips to the neck, and the neck to the middle of the head, in metres. */
const TRUNK = 0.56;
const NECK = 0.2;

/** Where the hips stand behind the front foot's line, and how high, in metres. */
const HIP = { back: -0.14, height: 0.86 } as const;

/**
 * The joints of one puller leaning back `lean` radians from upright.
 *
 * @param lean - How far the trunk leans back from upright, in radians
 * @param aside - How far the body stands off the rope toward +z, in metres
 */
export function pullerJoints(lean: number, aside: number) {
  const back = Math.sin(lean);
  const up = Math.cos(lean);
  const hip = [HIP.back, HIP.height, aside] as const;
  const neck = [hip[0] - TRUNK * back, hip[1] + TRUNK * up, aside] as const;
  const head = [
    neck[0] - NECK * back * 0.5 + 0.03,
    neck[1] + NECK * up,
    aside,
  ] as const;
  const shoulder = (side: number): Joint => [
    neck[0] + 0.02,
    neck[1] - 0.05,
    aside + (side * SHOULDERS) / 2,
  ];
  const hand = (reach: number): Joint => [reach, ROPE_HEIGHT, 0];
  const elbow = (from: Joint, to: Joint): Joint => [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2 - 0.06,
    (from[2] + to[2]) / 2 + 0.04 * Math.sign(aside),
  ];
  const nearShoulder = shoulder(-Math.sign(aside));
  const farShoulder = shoulder(Math.sign(aside));
  const front = hand(0.26);
  const rear = hand(0.04);
  const hipAt = (side: number): Joint => [
    hip[0],
    hip[1] - 0.04,
    aside + (side * HIPS) / 2,
  ];
  return {
    arms: [
      [nearShoulder, elbow(nearShoulder, front), front],
      [farShoulder, elbow(farShoulder, rear), rear],
    ] as const,
    head,
    hip,
    legs: [
      [hipAt(-1), [0.16, 0.47, aside - 0.12], [0.42, 0.09, aside - 0.13]],
      [hipAt(1), [0.12, 0.5, aside + 0.13], [-0.04, 0.09, aside + 0.15]],
    ] as const satisfies readonly (readonly [Joint, Joint, Joint])[],
    neck,
  };
}
