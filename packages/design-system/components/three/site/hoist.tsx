import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SITE_COLORS } from "@repo/design-system/lib/material/site";
import { useRef } from "react";
import type { Group } from "three";

/** The drum the rope winds on: its radius and its length along x, in metres. */
const DRUM = { long: 0.17, radius: 0.052 } as const;

/** The rope's radius: 8 mm wire rope. */
const ROPE = 0.004;

/** One metre of rope hanging straight down, stretched to the drop on every frame. */
const ROPE_LINE = [
  [0, 0, 0],
  [0, -1, 0],
] as const;

/** The motor's housing turned about the x axis: radius and length, with its cooling ribs. */
const MOTOR = [
  [0, 0],
  [0.062, 0],
  [0.07, 0.012],
  [0.07, 0.04],
  [0.066, 0.046],
  [0.07, 0.052],
  [0.07, 0.11],
  [0.066, 0.116],
  [0.07, 0.122],
  [0.07, 0.2],
  [0.06, 0.215],
  [0, 0.215],
] as const;

/** The drum: a steel barrel between two flanges, turned about the x axis. */
const BARREL = [
  [0, 0],
  [DRUM.radius + 0.022, 0],
  [DRUM.radius + 0.022, 0.008],
  [DRUM.radius, 0.01],
  [DRUM.radius, DRUM.long - 0.01],
  [DRUM.radius + 0.022, DRUM.long - 0.008],
  [DRUM.radius + 0.022, DRUM.long],
  [0, DRUM.long],
] as const;

/** The hook: a forged steel hook under its swivel, from the eye down round to its point. */
const HOOK = [
  [0, -0.02, 0],
  [0, -0.06, 0],
  [0.006, -0.085, 0],
  [0.026, -0.094, 0],
  [0.04, -0.08, 0],
  [0.038, -0.062, 0],
] as const;

/**
 * An electric site hoist hung under a steel arm, as a builder clamps one to
 * the top of a scaffold to lift loads: a safety yellow motor and gearbox, a
 * steel drum between flanges with its wire rope wound on, and the rope
 * hanging straight down from the drum's underside, which is on the origin,
 * to a swivel hook. The arm runs back along -x by `reach`. The hoist reads
 * `drop`, the rope paid out, on every frame: the rope stretches to it, the
 * hook hangs at its end, and the drum turns as far as the rope it pays out.
 *
 * @example
 * <Hoist drop={() => 4.2} reach={2.2} />
 *
 * @param drop - How far the hook hangs under the drum now, in metres
 * @param reach - How far back along -x the arm runs over what holds it
 */
export function Hoist({
  drop,
  reach,
}: {
  readonly drop: () => number;
  readonly reach: number;
}) {
  const rope = useRef<Group>(null);
  const hook = useRef<Group>(null);
  const drum = useRef<Group>(null);

  useFrame(() => {
    const length = Math.max(drop(), 0.01);
    if (rope.current && hook.current && drum.current) {
      rope.current.scale.y = length;
      hook.current.position.y = -length;
      drum.current.rotation.x = -length / DRUM.radius;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, DRUM.radius * 2 + 0.11, 0]}>
        <Sweep
          ends="flat"
          path={[
            [-reach, 0, 0],
            [0.32, 0, 0],
          ]}
          radius={0.03}
        />
        <Matter finish="cast" of="steel" />
      </mesh>
      <RoundedBox
        args={[0.52, 0.012, 0.15]}
        castShadow
        position={[0.08, DRUM.radius * 2 + 0.07, 0]}
        radius={0.004}
        smoothness={2}
      >
        <Matter color={SITE_COLORS.hoist} of="enamel" />
      </RoundedBox>
      <group position={[0, DRUM.radius, 0]}>
        <group ref={drum}>
          <group rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow position={[0, -DRUM.long / 2, 0]}>
              <Turn profile={BARREL} />
              <Matter finish="wound" of="steel" />
            </mesh>
          </group>
        </group>
        <mesh
          castShadow
          position={[DRUM.long / 2 + 0.005, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <Turn profile={MOTOR} />
          <Matter color={SITE_COLORS.hoist} of="enamel" />
        </mesh>
        <RoundedBox
          args={[0.07, 0.15, 0.13]}
          castShadow
          position={[-DRUM.long / 2 - 0.04, 0.01, 0]}
          radius={0.012}
          smoothness={3}
        >
          <Matter color={SITE_COLORS.hoist} of="enamel" />
        </RoundedBox>
      </group>
      <group ref={rope} scale={[1, drop(), 1]}>
        <mesh castShadow>
          <Sweep path={ROPE_LINE} radius={ROPE} />
          <Matter finish="brushed" of="steel" />
        </mesh>
      </group>
      <group position={[0, -drop(), 0]} ref={hook}>
        <mesh castShadow position={[0, -0.01, 0]}>
          <Turn
            profile={[
              [0, 0.012],
              [0.014, 0.008],
              [0.016, -0.018],
              [0.008, -0.026],
              [0, -0.026],
            ]}
          />
          <Matter color={SITE_COLORS.hoist} of="enamel" />
        </mesh>
        <mesh castShadow>
          <Sweep ends="round" path={HOOK} radius={0.007} />
          <Matter finish="cast" of="steel" />
        </mesh>
      </group>
    </group>
  );
}
