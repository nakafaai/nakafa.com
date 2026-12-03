import { Sweep } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { useEffect, useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** A cut soil monolith: intact bedrock and a topsoil horizon with a shared seam. */
export function SoilProfile({ depth }: { readonly depth: number }) {
  const bedrock = useMemo(
    () => new RoundedBoxGeometry(2.42, 0.26, 1.52, 2, 0.015),
    []
  );
  const topsoil = useMemo(
    () => new RoundedBoxGeometry(2.42, depth, 1.52, 2, 0.009),
    [depth]
  );
  useEffect(() => () => bedrock.dispose(), [bedrock]);
  useEffect(() => () => topsoil.dispose(), [topsoil]);
  return (
    <group>
      <mesh castShadow geometry={bedrock} position={[0, 0.13, 0]} receiveShadow>
        <SurfaceMaterial
          bump={0.9}
          color={BIOME_COLORS.bedrockSlate}
          repeat={[4, 3]}
          roughness={0.94}
          surface="stone"
        />
      </mesh>
      {depth > 0 ? (
        <mesh
          castShadow
          geometry={topsoil}
          position={[0, 0.255 + depth / 2, 0]}
          receiveShadow
        >
          <SurfaceMaterial
            bump={0.9}
            color={BIOME_COLORS.humusBrown}
            repeat={[5, 3]}
            roughness={0.96}
            surface="bark"
          />
        </mesh>
      ) : null}
    </group>
  );
}

const FALLEN_BRANCH = [
  [-0.23, 0.055, -0.07],
  [0, 0.05, 0.01],
  [0.26, 0.037, 0.04],
] as const;

/** The remnant of a branch on a previously vegetated site after a fire. */
export function CharredBranch() {
  return (
    <mesh castShadow receiveShadow>
      <Sweep
        path={FALLEN_BRANCH}
        radius={[
          [0, 0.056],
          [1, 0.038],
        ]}
      />
      <SurfaceMaterial
        bump={0.95}
        color={BIOME_COLORS.charredWood}
        repeat={[4, 1]}
        roughness={0.92}
        surface="bark"
      />
    </mesh>
  );
}
