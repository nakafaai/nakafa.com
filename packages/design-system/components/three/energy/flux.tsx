import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import {
  BEAD_PACE,
  beadAt,
  headLength,
  headOutline,
} from "@repo/design-system/components/three/energy/stream";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { Array as Arr } from "effect";
import { useMemo, useRef } from "react";
import type { Mesh } from "three";
import { Euler, Quaternion, Vector3 } from "three";

/** How many beads of light ride one arrow. */
const BEADS = 4;

/** How much wider than the shaft a bead is. */
const BEAD_SIZE = 1.7;

/** The way every arrow is built before it is turned to its direction. */
const UP = new Vector3(0, 1, 0);

/**
 * An arrow of energy from `from` to `to`, in scene units: a glowing shaft of
 * `radius`, as thick as the flux it stands for, a cone at its head, and
 * beads of light that ride it from tail to head while the card plays. An
 * arrow with no flux to carry draws nothing.
 *
 * @example
 * <Flux color={amber} from={[0, 0.8, 0]} radius={0.015} to={[0, 0.1, 0]} />
 *
 * @param color - The colour of the energy it carries
 * @param from - Where its tail is
 * @param radius - How thick its shaft is
 * @param to - Where its tip is
 */
export function Flux({
  color,
  from,
  radius,
  to,
}: {
  readonly color: string;
  readonly from: readonly [number, number, number];
  readonly radius: number;
  readonly to: readonly [number, number, number];
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const travel = useRef(0);
  const beads = useRef<(Mesh | null)[]>([]);
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const head = headLength(radius, length);
  const run = length - head;
  const turn = useMemo(() => {
    const along = new Vector3(
      to[0] - from[0],
      to[1] - from[1],
      to[2] - from[2]
    ).normalize();
    const euler = new Euler().setFromQuaternion(
      new Quaternion().setFromUnitVectors(UP, along)
    );
    return [euler.x, euler.y, euler.z] as const;
  }, [from, to]);

  useFrame((_, delta) => {
    if (playing) {
      travel.current += simulationStep(delta) * BEAD_PACE;
    }
    for (const [index, bead] of beads.current.entries()) {
      bead?.position.set(0, beadAt(travel.current, index, BEADS, run), 0);
    }
  });

  if (radius < 0.0004 || run <= 0) {
    return null;
  }

  return (
    <group position={from} rotation={turn}>
      <mesh>
        <Sweep
          path={[
            [0, 0, 0],
            [0, run, 0],
          ]}
          radius={radius}
        />
        <Matter color={color} glow={0.55} of="light" opacity={0.82} />
      </mesh>
      <mesh position={[0, run, 0]}>
        <Turn profile={headOutline(radius, head)} />
        <Matter color={color} glow={0.55} of="light" opacity={0.82} />
      </mesh>
      {Arr.makeBy(BEADS, (index) => (
        <mesh
          key={index}
          ref={(bead) => {
            beads.current[index] = bead;
          }}
        >
          <sphereGeometry args={[radius * BEAD_SIZE, 16, 12]} />
          <Matter color={color} glow={1.6} of="light" />
        </mesh>
      ))}
    </group>
  );
}
