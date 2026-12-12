import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { paintFarmland } from "@repo/design-system/components/three/habitat/fields";
import { useStage } from "@repo/design-system/components/three/stage/context";
import {
  GROUND_REACHES,
  HORIZON_FADE_INNER,
  HORIZON_FADE_OUTER,
  useHorizonFade,
} from "@repo/design-system/components/three/stage/terrain";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { useEffect, useMemo } from "react";
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
} from "three";

/** How wide one tile of farmland lies on the ground, in metres: eight fields of about 160 m. */
const TILE = 1280;

/** How many texels one tile holds across on a full device and on a modest one. */
const TEXELS = { full: 2048, modest: 1024 } as const;

/**
 * Farmland seen from the air as far as the haze, lying at `level`: a
 * patchwork of crops, soil and pasture, hedgerows and farm tracks, with a
 * farmstead here and there, fading into the distance as the stage's own
 * ground does, so it has no edge to see. While its card plays the land
 * slides under a craft that hangs still in the frame, against the craft's
 * velocity over the ground, so the craft is seen to travel along its track.
 *
 * @param level - The height of the ground, in metres
 * @param east - The craft's velocity over the ground toward the east, in metres per second
 * @param north - The craft's velocity over the ground toward the north, in metres per second
 */
export function Farmland({
  east,
  level,
  north,
}: {
  readonly east: number;
  readonly level: number;
  readonly north: number;
}) {
  const { reach, tier } = useStage();
  const playing = useVisualScene((card) => card.playing, false);
  const radius = GROUND_REACHES * reach;
  const fade = useHorizonFade(
    HORIZON_FADE_INNER * reach,
    HORIZON_FADE_OUTER * reach
  );
  const land = useMemo(() => {
    const size = tier === "full" ? TEXELS.full : TEXELS.modest;
    const texture = new DataTexture(
      paintFarmland(size),
      size,
      size,
      RGBAFormat
    );
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set((2 * radius) / TILE, (2 * radius) / TILE);
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  }, [radius, tier]);
  useEffect(() => () => land.dispose(), [land]);

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    const step = simulationStep(delta) / TILE;
    land.offset.set(
      (land.offset.x + east * step) % 1,
      (land.offset.y + north * step) % 1
    );
  });

  return (
    <CameraBounds exclude>
      <mesh
        position={[0, level, 0]}
        receiveShadow
        renderOrder={-10}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[radius, 96]} />
        <meshStandardMaterial map={land} ref={fade} roughness={1} transparent />
      </mesh>
    </CameraBounds>
  );
}
