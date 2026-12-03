import { growClover } from "@repo/design-system/components/three/flora/clover";
import {
  growFern,
  growMoss,
} from "@repo/design-system/components/three/flora/patch";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { Color, DoubleSide, MeshPhysicalMaterial } from "three";

const GROW = { clover: growClover, fern: growFern, moss: growMoss };

/** Places one shared botanical specimen in each surveyed plot. */
export function SpecimenPlots({
  plots,
  seed,
  specimen,
}: {
  readonly plots: readonly {
    readonly id: string;
    readonly x: number;
    readonly yaw: number;
    readonly z: number;
  }[];
  readonly seed: number;
  readonly specimen: keyof typeof GROW;
}) {
  const geometry = useMemo(() => GROW[specimen](seed), [seed, specimen]);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        clearcoat: 0.12,
        roughness: 0.69,
        sheen: 0.25,
        sheenColor: new Color(BIOME_COLORS.leafSheen),
        side: DoubleSide,
        vertexColors: true,
      }),
    []
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return (
    <group>
      {Arr.map(plots, (plot) => (
        <mesh
          castShadow
          geometry={geometry}
          key={plot.id}
          material={material}
          position={[plot.x, 0, plot.z]}
          receiveShadow
          rotation={[0, plot.yaw, 0]}
          scale={specimen === "fern" ? 0.78 : 1}
        />
      ))}
    </group>
  );
}
