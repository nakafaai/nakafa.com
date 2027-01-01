import { useFrame, useThree } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import {
  PUFF_STRIDE,
  placePuffs,
  puffPixels,
  puffsOf,
} from "@repo/design-system/components/three/energy/puff";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { Array as Arr } from "effect";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Mesh, MeshStandardMaterial } from "three";
import { DataTexture, DoubleSide, LinearFilter } from "three";

/** How many pixels a puff's picture has on a side. */
const PICTURE = 64;

/**
 * A plume of gas rising from a mouth at the origin: the steam over boiling
 * water, or the smoke and hot air over a flame. Soft puffs with no edge are
 * born at the mouth, rise `height` in `life` seconds, swell from `mouth` to
 * `top` across, drift `drift` along +x and thin to nothing. The plume reads
 * its `density` again on every frame, so a kettle that comes to the boil
 * starts to steam without drawing anything else again. Each puff turns
 * to face the eye and takes the light of the place it is in, so steam is
 * bright by day and dim at dusk. It moves while the card plays and holds
 * still while it is paused.
 *
 * @example
 * <Plume color={steam} density={() => 0.5} drift={0.03} height={0.22} life={2.4} mouth={0.03} top={0.12} />
 *
 * @param color - The gas's colour: white for steam, grey for smoke
 * @param count - How many puffs the plume has
 * @param density - How dense a puff is at its densest now, from 0 to 1
 * @param drift - How far the plume drifts along +x by its top
 * @param height - How high it rises before it thins away
 * @param life - How long a puff takes to rise, in seconds
 * @param mouth - How wide a puff is at the mouth
 * @param top - How wide a puff has swollen by the top
 */
export function Plume({
  color,
  count = 16,
  density,
  drift,
  height,
  life,
  mouth,
  top,
}: {
  readonly color: string;
  readonly count?: number;
  readonly density: () => number;
  readonly drift: number;
  readonly height: number;
  readonly life: number;
  readonly mouth: number;
  readonly top: number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const camera = useThree((state) => state.camera);
  const meshes = useRef<(Mesh | null)[]>([]);
  const materials = useRef<(MeshStandardMaterial | null)[]>([]);
  const clock = useRef(life * 0.5);
  const puffs = useMemo(() => puffsOf(count), [count]);
  const shape = useMemo(
    () => ({ drift, height, life, mouth, strength: 1, top }),
    [drift, height, life, mouth, top]
  );
  const picture = useMemo(() => {
    const texture = new DataTexture(puffPixels(PICTURE), PICTURE, PICTURE);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => picture.dispose(), [picture]);

  const place = () => {
    placePuffs(puffs, clock.current, shape);
    const dense = Math.min(Math.max(density(), 0), 1);
    for (let puff = 0; puff < count; puff += 1) {
      const mesh = meshes.current[puff];
      const material = materials.current[puff];
      if (!(mesh && material)) {
        continue;
      }
      const at = puff * PUFF_STRIDE;
      mesh.position.set(puffs[at], puffs[at + 1], puffs[at + 2]);
      mesh.scale.setScalar(Math.max(puffs[at + 3], 1e-4));
      mesh.quaternion.copy(camera.quaternion);
      material.opacity = puffs[at + 4] * dense;
      mesh.visible = dense > 0;
    }
  };

  useLayoutEffect(place);
  useFrame((_, delta) => {
    if (playing) {
      clock.current += simulationStep(delta);
    }
    place();
  });

  return (
    <group>
      {Arr.makeBy(count, (puff) => (
        <mesh
          key={puff}
          ref={(mesh) => {
            meshes.current[puff] = mesh;
          }}
          renderOrder={2}
        >
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial
            color={color}
            depthWrite={false}
            map={picture}
            ref={(material) => {
              materials.current[puff] = material;
            }}
            roughness={1}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ))}
    </group>
  );
}
