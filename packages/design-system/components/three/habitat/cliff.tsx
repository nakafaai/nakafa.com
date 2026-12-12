import { solidOf } from "@repo/design-system/components/three/flora/solid";
import type { Crag } from "@repo/design-system/components/three/habitat/crag";
import {
  faceMesh,
  topMesh,
} from "@repo/design-system/components/three/habitat/crag";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { CLIFF_COLORS } from "@repo/design-system/lib/material/cliff";
import { useEffect, useMemo } from "react";

/** How many rows run up the face and how many columns along the coast, by the stage's tier. */
const FACE = { full: [72, 360], light: [48, 240] } as const;

/** How many rows of turf run inland, by the stage's tier. */
const TOP_ROWS = { full: 40, light: 26 } as const;

/** How many metres of rock one tile of its stone covers, across and up. */
const STONE_TILE = 3.2;

/** How many metres of turf one tile of its grass covers. */
const TURF_TILE = 2.4;

/** How high above the sea the waves wet the rock and the weed grows on it, in metres. */
const TIDE = 1.6;

/** The share of the face's rows the wet band at its foot takes. */
const WET_SHARE = 0.2;

/**
 * A sea cliff of bedded sandstone under a cap of turf, standing in the sea:
 * its face cut back along its bedding planes into ledges, split by joints
 * into blocks and notched by the waves at its foot, which is dark and wet
 * with weed as high as the waves reach and runs on under the water so no
 * gap shows; its edge straight beside the lab at x = 0 and bending into
 * headlands and coves further along the coast, which runs on into the haze;
 * its top rolling gently inland. Nothing of the face stands out past the
 * edge, so whatever falls from the edge falls clear into the sea.
 *
 * @param crag - The cliff: its height above the sea and its reach, in metres
 */
export function Cliff({ crag }: { readonly crag: Crag }) {
  const { tier } = useStage();
  const grade = tier === "full" ? "full" : "light";
  const [rows, columns] = FACE[grade];
  const wet = useMemo(
    () =>
      solidOf(
        faceMesh(crag, Math.round(rows * WET_SHARE), columns, [
          -crag.foot,
          TIDE,
        ])
      ),
    [columns, crag, rows]
  );
  const face = useMemo(
    () =>
      solidOf(
        faceMesh(crag, Math.round(rows * (1 - WET_SHARE)), columns, [
          TIDE,
          crag.height,
        ])
      ),
    [columns, crag, rows]
  );
  const top = useMemo(
    () => solidOf(topMesh(crag, TOP_ROWS[grade], columns)),
    [columns, crag, grade]
  );
  useEffect(() => () => wet.dispose(), [wet]);
  useEffect(() => () => face.dispose(), [face]);
  useEffect(() => () => top.dispose(), [top]);

  return (
    <group>
      <mesh castShadow geometry={wet} receiveShadow>
        <SurfaceMaterial
          bump={1}
          coat={0.7}
          color={CLIFF_COLORS.wrack}
          repeat={[
            (2 * crag.along) / STONE_TILE,
            (TIDE + crag.foot) / STONE_TILE,
          ]}
          roughness={0.6}
          surface="stone"
        />
      </mesh>
      <mesh castShadow geometry={face} receiveShadow>
        <SurfaceMaterial
          bump={1}
          color={CLIFF_COLORS.sandstone}
          repeat={[
            (2 * crag.along) / STONE_TILE,
            (crag.height - TIDE) / STONE_TILE,
          ]}
          roughness={0.95}
          surface="stone"
        />
      </mesh>
      <mesh castShadow geometry={top} receiveShadow>
        <SurfaceMaterial
          bump={0.8}
          color={CLIFF_COLORS.turf}
          repeat={[(2 * crag.along) / TURF_TILE, crag.back / TURF_TILE]}
          roughness={0.92}
          surface="grass"
        />
      </mesh>
    </group>
  );
}
