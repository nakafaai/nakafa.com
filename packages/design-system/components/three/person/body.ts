import type {
  LimbProps,
  Outline,
} from "@repo/design-system/components/three/person/lathe";
import { PERSON_COLORS } from "@repo/design-system/lib/material/person";
import { Array as Arr } from "effect";

/** The height of the crotch above the soles, in metres: where the trunk starts. */
const CROTCH = 0.8;

/** The trunk from the crotch to the neck, as half-widths at heights above the soles. */
export const TRUNK: Outline = Arr.map(
  [
    [0, 0.17],
    [0.15, 0.18],
    [0.158, 0.2],
    [0.16, 0.26],
    [0.186, 0.38],
    [0.2, 0.47],
    [0.15, 0.535],
    [0.062, 0.575],
    [0.054, 0.66],
  ],
  ([radius, height]) => [radius, height + CROTCH] as const
);

/** The trousers over the hips, from the crotch to the belt. */
export const HIPS: Outline = Arr.map(
  [
    [0, 0],
    [0.13, 0.006],
    [0.182, 0.07],
    [0.17, 0.16],
    [0.166, 0.2],
    [0, 0.2],
  ],
  ([radius, height]) => [radius, height + CROTCH] as const
);

/** The head from the chin to the crown. */
export const HEAD: Outline = Arr.map(
  [
    [0, 0.645],
    [0.045, 0.652],
    [0.074, 0.69],
    [0.088, 0.745],
    [0.093, 0.8],
    [0.084, 0.85],
    [0.055, 0.882],
    [0, 0.893],
  ],
  ([radius, height]) => [radius, height + CROTCH] as const
);

/** Short hair over the crown and the back of the head. */
export const HAIR: Outline = Arr.map(
  [
    [0.088, 0.77],
    [0.097, 0.81],
    [0.093, 0.85],
    [0.066, 0.884],
    [0, 0.9],
  ],
  ([radius, height]) => [radius, height + CROTCH] as const
);

/** The parts of the body that are turned: each an outline, flattened front to back. */
export const BODY = [
  {
    color: PERSON_COLORS.shirt,
    key: "trunk",
    outline: TRUNK,
    position: [0, 0, 0],
    scale: [0.62, 1, 1],
    surface: "cloth",
  },
  {
    color: PERSON_COLORS.trousers,
    key: "hips",
    outline: HIPS,
    position: [0, 0, 0],
    scale: [0.64, 1, 1],
    surface: "cloth",
  },
  {
    color: PERSON_COLORS.skin,
    key: "head",
    outline: HEAD,
    position: [0.01, 0, 0],
    scale: [1.06, 1, 0.9],
    surface: "tissue",
  },
  {
    color: PERSON_COLORS.hair,
    key: "hair",
    outline: HAIR,
    position: [-0.004, 0, 0],
    scale: [1.08, 1, 0.94],
    surface: "fur",
  },
] as const;

/** Where each leg swings from, and each arm, on the side `side` (1 or -1), in metres. */
export const JOINTS = {
  hip: (side: number) => [0, 0.9, side * 0.088] as const,
  shoulder: (side: number) => [0, 1.29, side * 0.2] as const,
};

/** The leg on the side `side` (1 or -1): a thigh, a shin and a shoe flat on the ground. */
export const legOf = (side: number): readonly LimbProps[] => [
  {
    color: PERSON_COLORS.trousers,
    from: JOINTS.hip(side),
    key: `thigh${side}`,
    surface: "cloth",
    thick: 0.082,
    thin: 0.06,
    to: [0.01, 0.47, side * 0.1],
  },
  {
    color: PERSON_COLORS.trousers,
    from: [0.01, 0.49, side * 0.1],
    key: `shin${side}`,
    surface: "cloth",
    thick: 0.06,
    thin: 0.045,
    to: [0, 0.07, side * 0.104],
  },
  {
    color: PERSON_COLORS.shoe,
    from: [-0.05, 0.042, side * 0.104],
    key: `shoe${side}`,
    surface: "rubber",
    thick: 0.048,
    thin: 0.04,
    to: [0.2, 0.038, side * 0.112],
  },
];

/** The arm on the side `side` (1 or -1), hanging: a sleeved upper arm, a forearm and a hand. */
export const armOf = (side: number): readonly LimbProps[] => [
  {
    color: PERSON_COLORS.shirt,
    from: JOINTS.shoulder(side),
    key: `upper${side}`,
    surface: "cloth",
    thick: 0.056,
    thin: 0.046,
    to: [-0.02, 1.02, side * 0.235],
  },
  {
    color: PERSON_COLORS.skin,
    from: [-0.02, 1.04, side * 0.235],
    key: `fore${side}`,
    surface: "tissue",
    thick: 0.04,
    thin: 0.03,
    to: [0.03, 0.78, side * 0.24],
  },
  {
    color: PERSON_COLORS.skin,
    from: [0.03, 0.79, side * 0.24],
    key: `hand${side}`,
    surface: "tissue",
    thick: 0.034,
    thin: 0.026,
    to: [0.045, 0.68, side * 0.236],
  },
];
