import type { Blade } from "@repo/design-system/components/three/flora/blade";
import { boulderMesh } from "@repo/design-system/components/three/flora/boulder";
import {
  growFern,
  growLichen,
  growLitter,
  growMoss,
} from "@repo/design-system/components/three/flora/cover";
import { Foliage } from "@repo/design-system/components/three/flora/foliage";
import {
  joinMeshes,
  limbMesh,
} from "@repo/design-system/components/three/flora/limb";
import { Soil } from "@repo/design-system/components/three/flora/soil";
import { solidOf } from "@repo/design-system/components/three/flora/solid";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";

const LEAF = {
  arch: 0.22,
  columns: 3,
  fold: 0.33,
  length: 1,
  outline: "lanceolate",
  relief: 0.015,
  rows: 7,
  teeth: 0,
  veins: 4,
  wave: 0.05,
  width: 0.32,
} satisfies Blade;
const MOSS = {
  ...LEAF,
  arch: 0.08,
  columns: 2,
  rows: 4,
  veins: 1,
  width: 0.19,
} satisfies Blade;
const LICHEN = {
  ...LEAF,
  arch: 0.01,
  outline: "obovate",
  wave: 0.3,
  width: 0.62,
} satisfies Blade;
const LITTER = {
  ...LEAF,
  outline: "ovate",
  teeth: 8,
  width: 0.56,
} satisfies Blade;

export function RockOutcrop({
  seed,
  squat = 0.48,
}: {
  readonly seed: number;
  readonly squat?: number;
}) {
  const { tier } = useStage();
  const rock = useMemo(
    () =>
      solidOf(
        boulderMesh({ crag: 0.57, rows: tier === "full" ? 14 : 9, seed, squat })
      ),
    [seed, squat, tier]
  );
  useEffect(() => () => rock.dispose(), [rock]);
  return (
    <mesh castShadow geometry={rock} receiveShadow>
      <SurfaceMaterial
        bump={1}
        color={BIOME_COLORS.bedrockSlate}
        repeat={[2, 2]}
        roughness={0.94}
        surface="stone"
      />
    </mesh>
  );
}

export function FernRosette({ seed }: { readonly seed: number }) {
  const { midribs, pinnae } = useMemo(() => {
    const fern = growFern({ fronds: 7, length: 0.35, pinnae: 9, seed });
    return {
      midribs: solidOf(joinMeshes(Arr.map(fern.limbs, limbMesh))),
      pinnae: fern.leaves,
    };
  }, [seed]);
  useEffect(() => () => midribs.dispose(), [midribs]);
  return (
    <group>
      <mesh castShadow geometry={midribs} receiveShadow>
        <SurfaceMaterial color={FLORA_COLORS.stemGreen} surface="leaf" />
      </mesh>
      <Foliage
        blade={LEAF}
        deep={BIOME_COLORS.fernTeal}
        leaves={pinnae}
        sun={FLORA_COLORS.leafSun}
      />
    </group>
  );
}

export function MossCarpet({ seed }: { readonly seed: number }) {
  const { tier } = useStage();
  const radius = 0.2;
  const heap = 0.04;
  const shoots = useMemo(
    () =>
      growMoss({
        blade: 0.015,
        count: tier === "full" ? 1400 : 780,
        heap,
        radius,
        seed,
      }),
    [seed, tier]
  );
  return (
    <group>
      <Soil count={16} heap={heap} radius={radius} seed={seed} wet={0.78} />
      <Foliage
        blade={MOSS}
        deep={FLORA_COLORS.mossDeep}
        leaves={shoots}
        sun={FLORA_COLORS.mossTip}
      />
    </group>
  );
}

export function LichenCrust({ seed }: { readonly seed: number }) {
  const lobes = useMemo(
    () => growLichen({ lobes: 120, radius: 0.19, seed }),
    [seed]
  );
  return (
    <Foliage
      blade={LICHEN}
      deep={BIOME_COLORS.lichenSage}
      leaves={lobes}
      sun={BIOME_COLORS.lichenLime}
      sway={0}
    />
  );
}

export function LeafLitter({ seed }: { readonly seed: number }) {
  const leaves = useMemo(
    () => growLitter({ blade: 0.055, count: 160, radius: 0.54, seed }),
    [seed]
  );
  return (
    <Foliage
      blade={LITTER}
      deep={FLORA_COLORS.woodPith}
      leaves={leaves}
      sun={FLORA_COLORS.grassDry}
      sway={0}
    />
  );
}
