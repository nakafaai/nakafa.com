import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { useRef } from "react";
import type { InstancedMesh, Vector3 } from "three";
import { Object3D } from "three";

/** The object every spark is placed through, reused so a frame allocates nothing. */
const PLACER = new Object3D();

/**
 * Sparks of light riding a flow of energy while the card plays: `count` small
 * glowing beads, spark `index` of them `share` of the way along the flow,
 * set by `place` wherever the flow runs. Each spark starts again at the
 * flow's start when it reaches its end.
 *
 * @example
 * <Sparks color={white} count={14} pace={0.12} place={(out, share) => out.set(share, 0.5, 0)} size={0.004} />
 *
 * @param color - The colour of their light
 * @param count - How many sparks ride the flow
 * @param pace - How much of the flow's length a spark crosses in a second
 * @param place - Where spark `index` is when it is `share` of the way along
 * @param size - Each spark's radius, in scene units
 */
export function Sparks({
  color,
  count,
  pace,
  place,
  size,
}: {
  readonly color: string;
  readonly count: number;
  readonly pace: number;
  readonly place: (out: Vector3, share: number, index: number) => void;
  readonly size: number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const sparks = useRef<InstancedMesh>(null);
  const travel = useRef(0);

  useFrame((_, delta) => {
    if (playing) {
      travel.current += simulationStep(delta) * pace;
    }
    const mesh = sparks.current;
    if (!mesh) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      place(PLACER.position, (travel.current + index / count) % 1, index);
      PLACER.updateMatrix();
      mesh.setMatrixAt(index, PLACER.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      frustumCulled={false}
      ref={sparks}
    >
      <sphereGeometry args={[size, 10, 8]} />
      <Matter color={color} glow={1.8} of="light" />
    </instancedMesh>
  );
}
