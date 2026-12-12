import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import {
  BUBBLE_STRIDE,
  bubblesOf,
  placeBubbles,
} from "@repo/design-system/components/three/apparatus/bubbles";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { Object3D } from "three";

/** How many bubbles a column of water can hold at a full boil. */
const BUBBLES = 90;

/** The object every bubble is placed through, reused so a frame allocates nothing. */
const PLACER = new Object3D();

/**
 * The vapour bubbles in water heated from below, its floor's middle at the
 * origin: none in cold water, a few small ones as it warms and a seething
 * boil at the end, each a thin bright film that swells as it rises. They
 * rise while the card plays and hold still while it is paused.
 *
 * @example
 * <Boil depth={0.06} radius={0.07} share={() => 0.8} />
 *
 * @param deep - How far the floor reaches toward the reader, for bubbles that rise against a pane
 * @param depth - How deep the water is
 * @param radius - The radius of the water's floor
 * @param share - How near the water is to its boil now, from 0 to 1, read again on every frame
 */
export function Boil({
  deep,
  depth,
  radius,
  share,
}: {
  readonly deep?: number;
  readonly depth: number;
  readonly radius: number;
  readonly share: () => number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const mesh = useRef<InstancedMesh>(null);
  const clock = useRef(0);
  const bubbles = useMemo(() => bubblesOf(BUBBLES), []);

  const place = () => {
    const instances = mesh.current;
    if (!instances) {
      return;
    }
    placeBubbles(bubbles, clock.current, {
      ...(deep === undefined ? {} : { deep }),
      depth,
      radius,
      share: share(),
    });
    for (let bubble = 0; bubble < BUBBLES; bubble += 1) {
      const at = bubble * BUBBLE_STRIDE;
      PLACER.position.set(bubbles[at], bubbles[at + 1], bubbles[at + 2]);
      PLACER.scale.setScalar(bubbles[at + 3]);
      PLACER.updateMatrix();
      instances.setMatrixAt(bubble, PLACER.matrix);
    }
    instances.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(place);
  useFrame((_, delta) => {
    if (playing) {
      clock.current += simulationStep(delta);
    }
    place();
  });

  return (
    <instancedMesh
      args={[undefined, undefined, BUBBLES]}
      frustumCulled={false}
      ref={mesh}
      renderOrder={2}
    >
      <sphereGeometry args={[1, 14, 10]} />
      <meshPhysicalMaterial
        clearcoat={1}
        clearcoatRoughness={0.05}
        color={LABWARE_COLORS.glass}
        depthWrite={false}
        ior={1.333}
        opacity={0.32}
        roughness={0.04}
        transparent
      />
    </instancedMesh>
  );
}
