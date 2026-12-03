import {
  PerspectiveCamera,
  RenderTexture,
  RoundedBox,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { LensFrom } from "@repo/design-system/components/three/apparatus/lens";
import {
  LENS,
  lensOf,
} from "@repo/design-system/components/three/apparatus/lens";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import type { ReactNode } from "react";
import { useLayoutEffect } from "react";
import type { Texture } from "three";

/** The light of a close view: soft all round, with a key from the upper left as on the bench. */
const LIGHT = {
  ambient: 0.7,
  front: [-0.4, 0.8, 1] as const,
  strength: 2.2,
  top: [-0.35, 1.2, 0.55] as const,
};

/** Lends the bench's surroundings to a close view, so its glass and metal reflect the same room. */
function Room({ environment }: { readonly environment: Texture | null }) {
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    scene.environment = environment;
  }, [environment, scene]);
  return null;
}

/**
 * A close view standing at `at` and facing +z (or turned by `rotation`): a
 * framed picture `size` metres tall and `size * aspect` metres wide in a thin
 * black bezel, showing `children` magnified, seen straight on from in front of
 * `look` (or straight down from above when `from` is `"top"`) so that `span`
 * metres of them fill the picture top to bottom, against a `ground` such as a
 * white card. The children are drawn on their own: pass the part of the
 * apparatus the view shows, in the same place as it stands on the bench.
 *
 * @example
 * <Inset at={[0.22, 0.63, 0]} look={[0, 0.63, 0]} size={0.17} span={0.03}>
 *   <Burette holds={titrant} reading={12.3} />
 * </Inset>
 *
 * @param aspect - The picture's width divided by its height
 * @param at - Where the middle of the picture stands
 * @param children - What the view shows
 * @param from - Which side the camera looks from: `"front"` (+z) or `"top"` (+y)
 * @param ground - The colour behind what it shows
 * @param look - The point of the children the view centres on
 * @param rotation - Euler angles tilting the picture toward the camera
 * @param size - The picture's height, in metres
 * @param span - How much of the children the view shows, top to bottom, in metres
 */
export function Inset({
  aspect = 1,
  at,
  children,
  from = "front",
  ground = LABWARE_COLORS.card,
  look,
  rotation = [0, 0, 0],
  size,
  span,
}: {
  readonly aspect?: number;
  readonly at: readonly [number, number, number];
  readonly children: ReactNode;
  readonly from?: LensFrom;
  readonly ground?: string;
  readonly look: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly size: number;
  readonly span: number;
}) {
  const environment = useThree((state) => state.scene.environment);
  const lens = lensOf(look, span, from);
  const keyOffset = from === "top" ? LIGHT.top : LIGHT.front;
  const border = size * LENS.frame;
  const width = size * aspect;
  const textureWidth = Math.round(LENS.pixels * aspect);

  return (
    <group
      position={[at[0], at[1], at[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      <RoundedBox
        args={[width + border * 2, size + border * 2, border]}
        position={[0, 0, -border / 2 - 0.0005]}
        radius={border / 3}
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.08}
          color={LABWARE_COLORS.bezel}
          repeat={[4, 4]}
          roughness={0.92}
          surface="plastic"
        />
      </RoundedBox>
      <mesh>
        <planeGeometry args={[width, size]} />
        <meshBasicMaterial>
          <RenderTexture attach="map" height={LENS.pixels} width={textureWidth}>
            <PerspectiveCamera
              aspect={aspect}
              far={lens.far}
              fov={LENS.fov}
              makeDefault
              manual
              near={lens.near}
              position={lens.camera}
              rotation={lens.rotation}
            />
            <Room environment={environment} />
            <color args={[ground]} attach="background" />
            <ambientLight intensity={LIGHT.ambient} />
            <directionalLight
              intensity={LIGHT.strength}
              position={[
                look[0] + keyOffset[0],
                look[1] + keyOffset[1],
                look[2] + keyOffset[2],
              ]}
            />
            {children}
          </RenderTexture>
        </meshBasicMaterial>
      </mesh>
    </group>
  );
}
