import { RoundedBox } from "@react-three/drei";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { Array as Arr } from "effect";

/** How far in from the patch's corners the posts that hold the layer stand. */
const INSET = 0.02;

/**
 * A model of the simplest greenhouse effect at the size of a table top: a
 * block of soil `wide` along x, `deep` along z and `thick` under a lawn
 * whose top is y = 0, coloured `lawn`, and over it a slab of atmosphere
 * `under` high and `layer` thick on four steel posts, as clouded as
 * `haze`, from 0 for clear to 1 for opaque.
 *
 * @example
 * <GroundPatch deep={0.3} haze={0.6} lawn={green} layer={0.03} thick={0.07} under={0.36} wide={0.72} />
 *
 * @param deep - How far the patch runs back along z
 * @param haze - How clouded the atmosphere's slab is, from 0 to 1
 * @param lawn - The colour of the lawn on top of the soil
 * @param layer - How thick the atmosphere's slab is
 * @param thick - How thick the block of soil is
 * @param under - How high the slab's underside is
 * @param wide - How far the patch runs along x
 */
export function GroundPatch({
  deep,
  haze,
  lawn,
  layer,
  thick,
  under,
  wide,
}: {
  readonly deep: number;
  readonly haze: number;
  readonly lawn: string;
  readonly layer: number;
  readonly thick: number;
  readonly under: number;
  readonly wide: number;
}) {
  return (
    <group>
      <RoundedBox
        args={[wide, thick, deep]}
        castShadow
        position={[0, -thick / 2 - 0.01, 0]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={1}
          color={ENERGY_COLORS.soil}
          repeat={[6, 1]}
          roughness={0.96}
          surface="soil"
        />
      </RoundedBox>
      <RoundedBox
        args={[wide, 0.012, deep]}
        position={[0, -0.006, 0]}
        radius={0.003}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          color={lawn}
          repeat={[8, 4]}
          roughness={0.9}
          surface="grass"
        />
      </RoundedBox>
      {Arr.flatMap([-1, 1] as const, (x) =>
        Arr.map([-1, 1] as const, (z) => (
          <mesh castShadow key={`${x}:${z}`}>
            <Sweep
              path={[
                [x * (wide / 2 - INSET), 0, z * (deep / 2 - INSET)],
                [x * (wide / 2 - INSET), under, z * (deep / 2 - INSET)],
              ]}
              radius={0.004}
            />
            <Matter finish="brushed" of="steel" />
          </mesh>
        ))
      )}
      <RoundedBox
        args={[wide, layer, deep]}
        position={[0, under + layer / 2, 0]}
        radius={0.004}
        renderOrder={3}
        smoothness={3}
      >
        <Matter
          color={getColor("SLATE", 400)}
          of="plastic"
          opacity={0.18 + haze * 0.55}
        />
      </RoundedBox>
    </group>
  );
}
