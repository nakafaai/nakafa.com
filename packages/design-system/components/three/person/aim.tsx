import {
  HAIR,
  HEAD,
  HIPS,
  TRUNK,
} from "@repo/design-system/components/three/person/body";
import type { LimbProps } from "@repo/design-system/components/three/person/lathe";
import { Figure } from "@repo/design-system/components/three/person/lathe";
import { PERSON_COLORS } from "@repo/design-system/lib/material/person";
import type { ReactNode, RefObject } from "react";
import type { Group } from "three";

/** The hip joint the upper body leans back about, in metres above the ground. */
export const HIP = [0, 0.95, 0] as const;

/**
 * The pocket of the right shoulder where a rifle's butt pad rests, in metres
 * from the ground between the feet, and the height its bore runs at.
 */
export const POCKET = [0.05, 1.33, 0.13] as const;

/** The hips in trousers, which stay with the legs. */
const LOWER_TURNED = [
  {
    color: PERSON_COLORS.trousers,
    key: "hips",
    outline: HIPS,
    position: [0, 0, 0],
    scale: [0.64, 1, 1],
    surface: "cloth",
  },
] as const;

/** The trunk and the head, laid on the stock with the cheek against the comb. */
const UPPER_TURNED = [
  {
    color: PERSON_COLORS.shirt,
    key: "trunk",
    outline: TRUNK,
    position: [0, 0, 0],
    scale: [0.62, 1, 1],
    surface: "cloth",
  },
  {
    color: PERSON_COLORS.skin,
    key: "head",
    outline: HEAD,
    position: [0.07, -0.05, 0.075],
    scale: [1.06, 1, 0.9],
    surface: "tissue",
  },
  {
    color: PERSON_COLORS.hair,
    key: "hair",
    outline: HAIR,
    position: [0.066, -0.05, 0.075],
    scale: [1.08, 1, 0.94],
    surface: "fur",
  },
] as const;

/** The legs in a firm stance: the left foot forward, the right back and turned out. */
const LEGS = [
  {
    color: PERSON_COLORS.trousers,
    from: [0, 0.9, -0.088],
    key: "thighLeft",
    surface: "cloth",
    thick: 0.082,
    thin: 0.06,
    to: [0.11, 0.48, -0.13],
  },
  {
    color: PERSON_COLORS.trousers,
    from: [0.11, 0.5, -0.13],
    key: "shinLeft",
    surface: "cloth",
    thick: 0.06,
    thin: 0.045,
    to: [0.15, 0.07, -0.15],
  },
  {
    color: PERSON_COLORS.shoe,
    from: [0.1, 0.042, -0.15],
    key: "shoeLeft",
    surface: "rubber",
    thick: 0.048,
    thin: 0.04,
    to: [0.35, 0.038, -0.16],
  },
  {
    color: PERSON_COLORS.trousers,
    from: [0, 0.9, 0.088],
    key: "thighRight",
    surface: "cloth",
    thick: 0.082,
    thin: 0.06,
    to: [-0.09, 0.48, 0.14],
  },
  {
    color: PERSON_COLORS.trousers,
    from: [-0.09, 0.5, 0.14],
    key: "shinRight",
    surface: "cloth",
    thick: 0.06,
    thin: 0.045,
    to: [-0.15, 0.07, 0.17],
  },
  {
    color: PERSON_COLORS.shoe,
    from: [-0.2, 0.042, 0.15],
    key: "shoeRight",
    surface: "rubber",
    thick: 0.048,
    thin: 0.04,
    to: [0.03, 0.038, 0.22],
  },
] satisfies readonly LimbProps[];

/**
 * The arms on the rifle: the right hand on the pistol grip with the elbow
 * out, the left reaching across under the fore-end.
 */
const ARMS = [
  {
    color: PERSON_COLORS.shirt,
    from: [0, 1.29, 0.2],
    key: "upperRight",
    surface: "cloth",
    thick: 0.056,
    thin: 0.046,
    to: [0.12, 1.12, 0.33],
  },
  {
    color: PERSON_COLORS.skin,
    from: [0.11, 1.13, 0.32],
    key: "foreRight",
    surface: "tissue",
    thick: 0.04,
    thin: 0.032,
    to: [0.41, 1.27, 0.16],
  },
  {
    color: PERSON_COLORS.skin,
    from: [0.4, 1.27, 0.16],
    key: "handRight",
    surface: "tissue",
    thick: 0.036,
    thin: 0.028,
    to: [0.48, 1.28, 0.14],
  },
  {
    color: PERSON_COLORS.shirt,
    from: [0, 1.29, -0.2],
    key: "upperLeft",
    surface: "cloth",
    thick: 0.056,
    thin: 0.046,
    to: [0.28, 1.1, -0.12],
  },
  {
    color: PERSON_COLORS.skin,
    from: [0.27, 1.11, -0.12],
    key: "foreLeft",
    surface: "tissue",
    thick: 0.04,
    thin: 0.032,
    to: [0.67, 1.3, 0.1],
  },
  {
    color: PERSON_COLORS.skin,
    from: [0.66, 1.3, 0.1],
    key: "handLeft",
    surface: "tissue",
    thick: 0.036,
    thin: 0.028,
    to: [0.74, 1.31, 0.125],
  },
] satisfies readonly LimbProps[];

/**
 * A student standing to fire a rifle at real size, in metres, facing +x with
 * the origin on the ground between the feet: the left foot forward, the
 * cheek on the stock, the right hand on the grip and the left under the
 * fore-end. What the student holds is `children`, placed from `POCKET`.
 * Everything above the hips is in the group `upper`, which turns about
 * `HIP`, so a scene can rock the shoulder back with the rifle's kick.
 *
 * @param children - What the student holds, in the student's own frame
 * @param upper - The group above the hips, for the scene to turn
 */
export function Aiming({
  children,
  upper,
}: {
  readonly children: ReactNode;
  readonly upper: RefObject<Group | null>;
}) {
  return (
    <group>
      <Figure limbs={LEGS} turned={LOWER_TURNED} />
      <group position={HIP} ref={upper}>
        <group position={[-HIP[0], -HIP[1], -HIP[2]]}>
          <Figure limbs={ARMS} turned={UPPER_TURNED} />
          {children}
        </group>
      </group>
    </group>
  );
}
