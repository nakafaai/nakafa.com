import type { RiseSchema } from "@repo/design-system/components/three/energy/land";
import { landGeometry } from "@repo/design-system/components/three/energy/land";
import { useStage } from "@repo/design-system/components/three/stage/context";
import type { Ground } from "@repo/design-system/components/three/stage/land";
import {
  GROUND_REACHES,
  GroundMaterial,
} from "@repo/design-system/components/three/stage/terrain";
import { useEffect, useMemo } from "react";

/** How wide the stage lays one tile of its ground's texture, in reaches. */
const TILE_REACHES = 0.22;

/**
 * One rise of a site's land, painted exactly as the stage paints its own
 * ground: the same texture in the same place, the same material, and the
 * same fade into the haze, so a site's rises read as one piece of land with
 * no rim to see.
 */
export function Rise({
  ground,
  rise,
}: {
  readonly ground: Ground;
  readonly rise: typeof RiseSchema.Type;
}) {
  const { reach } = useStage();
  const tiles = (2 * GROUND_REACHES) / TILE_REACHES;
  const geometry = useMemo(
    () => landGeometry(rise, 2 * GROUND_REACHES * reach),
    [reach, rise]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      position={[rise.at[0], rise.at[1], rise.at[2]]}
      receiveShadow
      renderOrder={-10}
      userData={{ treatAsOpaque: true }}
    >
      <GroundMaterial kind={ground} repeat={[tiles, tiles]} />
    </mesh>
  );
}
