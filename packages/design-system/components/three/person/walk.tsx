import { useFrame } from "@react-three/fiber";
import {
  armOf,
  BODY,
  JOINTS,
  legOf,
} from "@repo/design-system/components/three/person/body";
import { Figure } from "@repo/design-system/components/three/person/lathe";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/** How far each leg swings forward and back from upright at the end of a step, in radians, and each arm. */
const SWING = { arm: 0.3, leg: 0.4 } as const;

/** How long one stride is, from a heel strike to the next strike of the same heel, in metres. */
const STRIDE = 1.3;

/** The two sides of the body, the left first. */
const SIDES = [1, -1] as const;

/** Each side's leg and arm, built once. */
const LIMBS = Arr.map(SIDES, (side) => ({
  arm: armOf(side),
  hip: JOINTS.hip(side),
  leg: legOf(side),
  shoulder: JOINTS.shoulder(side),
  side,
}));

/** How far below standing height the hips ride when the legs swing `angle` from upright, so the feet stay on the ground. */
const sinkOf = (angle: number) => JOINTS.hip(1)[1] * (1 - Math.cos(angle));

/**
 * A secondary-school student walking at real size, in metres: facing +x with
 * the origin on the ground under the hips. `stride()` says, on every frame,
 * how far along the student has walked, and the legs swing from the hips in
 * step with it, each arm against its own leg, while the hips ride down so
 * the feet never leave the ground or sink into it.
 *
 * @param stride - How far the student has walked, in metres
 */
export function Walking({ stride }: { readonly stride: () => number }) {
  const body = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const arms = useRef<(Group | null)[]>([]);

  useFrame(() => {
    const swing = Math.sin((stride() / STRIDE) * Math.PI * 2);
    const angle = SWING.leg * swing;
    if (body.current) {
      body.current.position.y = -sinkOf(angle);
    }
    for (const [index, side] of SIDES.entries()) {
      const leg = legs.current[index];
      const arm = arms.current[index];
      if (leg) {
        leg.rotation.z = side * angle;
      }
      if (arm) {
        arm.rotation.z = -side * SWING.arm * swing;
      }
    }
  });

  return (
    <group ref={body}>
      <Figure limbs={[]} turned={BODY} />
      {Arr.map(LIMBS, ({ arm, hip, leg, shoulder, side }, index) => (
        <group key={side}>
          <group
            position={hip}
            ref={(node) => {
              legs.current[index] = node;
            }}
          >
            <group position={[-hip[0], -hip[1], -hip[2]]}>
              <Figure limbs={leg} turned={[]} />
            </group>
          </group>
          <group
            position={shoulder}
            ref={(node) => {
              arms.current[index] = node;
            }}
          >
            <group position={[-shoulder[0], -shoulder[1], -shoulder[2]]}>
              <Figure limbs={arm} turned={[]} />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}
