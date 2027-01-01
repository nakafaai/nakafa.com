import { RoundedBox } from "@react-three/drei";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { CAR_COLORS } from "@repo/design-system/lib/material/car";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";

/** The post, in metres: how tall it stands, how far it is driven into the verge, and its section. */
const POST = { buried: 0.25, deep: 0.1, tall: 1, wide: 0.12 } as const;

/** The black band round the top of the post. */
const BAND = { below: 0.12, tall: 0.22 } as const;

/** The reflector set in the band, facing the road. */
const REFLECTOR = { tall: 0.13, wide: 0.05 } as const;

/**
 * A white roadside delineator post, as stands in the verge every so many
 * metres along a country road: a moulded plastic post a metre tall driven
 * into the ground, a black band round its top and an amber reflector in
 * the band. It is drawn in metres with its foot at the ground at the
 * origin, its face toward +z, where the road runs.
 */
export function Delineator() {
  const bandMiddle = POST.tall - BAND.below - BAND.tall / 2;

  return (
    <group>
      <RoundedBox
        args={[POST.wide, POST.tall + POST.buried, POST.deep]}
        castShadow
        position={[0, (POST.tall - POST.buried) / 2, 0]}
        radius={0.025}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          color={ROAD_COLORS.distancePost}
          repeat={[1, 6]}
          roughness={0.55}
          surface="plastic"
        />
      </RoundedBox>
      <RoundedBox
        args={[POST.wide + 0.004, BAND.tall, POST.deep + 0.004]}
        position={[0, bandMiddle, 0]}
        radius={0.025}
        smoothness={3}
      >
        <SurfaceMaterial
          color={CAR_COLORS.grille}
          repeat={[1, 2]}
          roughness={0.5}
          surface="plastic"
        />
      </RoundedBox>
      <RoundedBox
        args={[REFLECTOR.wide, REFLECTOR.tall, 0.01]}
        position={[0, bandMiddle, POST.deep / 2 + 0.004]}
        radius={0.004}
        smoothness={2}
      >
        <SurfaceMaterial
          color={MACHINE_COLORS.signalAmber}
          metalness={0.3}
          roughness={0.2}
          surface="polished"
        />
      </RoundedBox>
    </group>
  );
}
