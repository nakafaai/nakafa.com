import { faces } from "@repo/design-system/components/three/organism/budget";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type {
  Loft,
  Station,
} from "@repo/design-system/components/three/organism/loft";
import {
  dorsal,
  loftBody,
} from "@repo/design-system/components/three/organism/loft";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Array as Arr, Schema } from "effect";
import { Color } from "three";

const SKIN = new Color(ECOLOGY_COLORS.skin);
const SKIN_DEEP = new Color(ECOLOGY_COLORS.skinDeep);
const HAIR = new Color(ECOLOGY_COLORS.hairBlack);
const DENIM = new Color(ECOLOGY_COLORS.denim);
const SHOE = new Color(ECOLOGY_COLORS.shoe);
const WHITE = new Color(1, 1, 1);
const MASK = new Color(ECOLOGY_COLORS.surgicalMask);

/**
 * A side of the body, 1 the left and -1 the right; for a person in
 * mid-stride, the leg that is forward. The arms swing the other way, the
 * left arm back while the left leg steps forward.
 */
const SideSchema = Schema.Literals([1, -1]);
type Side = typeof SideSchema.Type;

/** One place of a limb, x, y and z, and its radius there, in metres. */
const JointSchema = Schema.Tuple([
  Schema.Finite,
  Schema.Finite,
  Schema.Finite,
  Schema.Finite,
]);
type Joint = typeof JointSchema.Type;

/** A round part lofted through its joints and closed at both ends. */
function part(
  joints: readonly Joint[],
  paint: Loft["paint"],
  detail: number,
  seed: number
): Form {
  const stations = Arr.map(
    joints,
    ([x, y, z, radius]): Station => ({
      centre: [x, y, z],
      tall: radius,
      wide: radius,
    })
  );
  return loftBody({
    along: faces(24, detail),
    around: faces(16, detail),
    belly: 0,
    lump: 0.03,
    paint,
    relief: () => 0,
    seed,
    square: 2,
    stations,
    up: [1, 0, 0],
  });
}

/** Paints a whole part one colour, shaded a little at random by its folds. */
function plain(color: Color): Loft["paint"] {
  return (_along, _around, ink) => {
    ink.copy(color);
  };
}

/** Where a leg runs from hip to ankle on `side` (1 is the left), forward by `reach`. */
function legOf(side: Side, reach: number): readonly Joint[] {
  const z = side * 0.09;
  return [
    [0, 0.98, z, 0],
    [0, 0.95, z, 0.07],
    [reach * 0.35, 0.72, z, 0.066],
    [reach * 0.6, 0.5, z * 1.05, 0.05],
    [reach * 0.85, 0.28, z * 1.08, 0.048],
    [reach, 0.11, z * 1.1, 0.036],
    [reach, 0.09, z * 1.1, 0],
  ];
}

/** A shoe under the ankle at `x`, its toe forward, on `side`. */
function shoeOf(side: Side, x: number): readonly Joint[] {
  const z = side * 0.1;
  return [
    [x - 0.07, 0.058, z, 0],
    [x - 0.06, 0.058, z, 0.04],
    [x, 0.053, z, 0.045],
    [x + 0.1, 0.043, z, 0.04],
    [x + 0.15, 0.038, z, 0],
  ];
}

/** An upper arm from the shoulder on `side`, swung forward by `swing`, to the elbow. */
function sleeveOf(side: Side, swing: number): readonly Joint[] {
  const z = side * 0.2;
  return [
    [0, 1.43, z * 0.9, 0],
    [0, 1.41, z, 0.058],
    [swing * 0.5, 1.28, z * 1.04, 0.05],
    [swing, 1.14, z * 1.06, 0.046],
  ];
}

/** A forearm and hand from the elbow on `side`, swung forward by `swing`. */
function forearmOf(side: Side, swing: number): readonly Joint[] {
  const z = side * 0.212;
  return [
    [swing, 1.16, z, 0],
    [swing, 1.14, z, 0.042],
    [swing * 1.6, 0.94, z, 0.033],
    [swing * 1.85, 0.86, z, 0.038],
    [swing * 2, 0.79, z, 0.03],
    [swing * 2.05, 0.76, z, 0],
  ];
}

/** The head on its neck: skin at the face, dark hair over the crown and the back. */
const head: Loft["paint"] = (along, around, ink) => {
  const back = 1 - dorsal(around);
  const hair = along > 0.62 || (along > 0.35 && back > 0.6);
  ink
    .copy(SKIN)
    .lerp(SKIN_DEEP, 0.2 * back)
    .lerp(HAIR, hair ? 1 : 0);
};

/** The torso from the hips to the base of the neck. */
const TORSO: readonly Joint[] = [
  [0, 0.86, 0, 0],
  [0, 0.88, 0, 0.13],
  [0, 1.05, 0, 0.14],
  [0, 1.25, 0, 0.16],
  [0, 1.4, 0, 0.165],
  [0, 1.46, 0, 0.1],
  [0, 1.49, 0, 0],
];

/**
 * A person walking, facing +x with their left to +z, in metres: about
 * 1.7 m tall, in a shirt, jeans and shoes, one leg forward and the arms
 * swinging the other way. The shirt is a part of its own, painted white, so
 * a crowd can tint each person's shirt; the rest is the body.
 */
function shirtOf(stride: Side, detail: number): readonly Form[] {
  const torso = loftBody({
    along: faces(32, detail),
    around: faces(24, detail),
    belly: 0,
    lump: 0.05,
    paint: plain(WHITE),
    relief: () => 0,
    seed: 61,
    square: 2.3,
    stations: Arr.map(TORSO, ([x, y, z, radius]) => ({
      centre: [x, y, z],
      tall: radius * 0.68,
      wide: radius,
    })),
    up: [1, 0, 0],
  });
  return [
    torso,
    part(sleeveOf(1, -stride * 0.12), plain(WHITE), detail, 62),
    part(sleeveOf(-1, stride * 0.12), plain(WHITE), detail, 63),
  ];
}

/** The rest of that walker: jeans, shoes, forearms and hands, and the head with its hair. */
function bodyOf(stride: Side, detail: number): readonly Form[] {
  const forward = stride * 0.2;
  return [
    part(legOf(1, forward), plain(DENIM), detail, 71),
    part(legOf(-1, -forward), plain(DENIM), detail, 72),
    part(shoeOf(1, forward), plain(SHOE), detail, 73),
    part(shoeOf(-1, -forward), plain(SHOE), detail, 74),
    part(forearmOf(1, -stride * 0.12), plain(SKIN), detail, 75),
    part(forearmOf(-1, stride * 0.12), plain(SKIN), detail, 76),
    part(
      [
        [0.01, 1.44, 0, 0],
        [0.01, 1.47, 0, 0.05],
        [0.015, 1.55, 0, 0.055],
        [0.02, 1.58, 0, 0.085],
        [0.025, 1.66, 0, 0.098],
        [0.02, 1.74, 0, 0.088],
        [0.01, 1.78, 0, 0.05],
        [0.005, 1.79, 0, 0],
      ],
      head,
      detail,
      77
    ),
  ];
}

/** A surgical mask over the mouth and nose, on the front of the face. */
export function maskForms(detail: number): readonly Form[] {
  return [
    loftBody({
      along: faces(12, detail),
      around: faces(16, detail),
      belly: 0,
      lump: 0,
      paint: plain(MASK),
      relief: () => 0,
      seed: 81,
      square: 3,
      stations: [
        { centre: [0.1, 1.585, 0], tall: 0, wide: 0 },
        { centre: [0.106, 1.6, 0], tall: 0.014, wide: 0.07 },
        { centre: [0.11, 1.64, 0], tall: 0.014, wide: 0.075 },
        { centre: [0.106, 1.655, 0], tall: 0, wide: 0 },
      ],
      up: [1, 0, 0],
    }),
  ];
}

/** The shirt of a walker stepping out with the left leg, and with the right. */
export const leftShirt = (detail: number) => shirtOf(1, detail);
export const rightShirt = (detail: number) => shirtOf(-1, detail);

/** The body of a walker stepping out with the left leg, and with the right. */
export const leftBody = (detail: number) => bodyOf(1, detail);
export const rightBody = (detail: number) => bodyOf(-1, detail);
