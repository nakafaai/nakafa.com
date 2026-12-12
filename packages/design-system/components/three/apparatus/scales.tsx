import { RoundedBox } from "@react-three/drei";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { LIFT_COLORS } from "@repo/design-system/lib/material/lift";
import { Array as Arr } from "effect";

/** The scales' plate in metres: how wide and deep it is, and how tall it stands on its feet. */
const PLATE = { deep: 0.3, tall: 0.045, wide: 0.32 } as const;

/** The display window near the front edge of the plate, in metres. */
const SCREEN = { deep: 0.034, wide: 0.085 } as const;

/** The height of the scales' top above the floor, in metres: where whoever weighs stands. */
export const SCALES_TOP = PLATE.tall;

/**
 * Bathroom scales on the floor, in metres: a white plastic plate on four
 * rubber feet with a ribbed rubber tread on top and a grey display window
 * at the front edge. The front faces +x, the origin is on the floor under
 * the middle of the plate, and its top stands at `SCALES_TOP`.
 */
export function Scales() {
  return (
    <group>
      <RoundedBox
        args={[PLATE.wide, PLATE.tall - 0.006, PLATE.deep]}
        position={[0, 0.006 + (PLATE.tall - 0.006) / 2, 0]}
        radius={0.012}
        smoothness={4}
      >
        <Matter color={LIFT_COLORS.scales} of="plastic" />
      </RoundedBox>
      <RoundedBox
        args={[PLATE.wide - 0.07, 0.003, PLATE.deep - 0.05]}
        position={[-0.02, PLATE.tall, 0]}
        radius={0.0012}
        smoothness={2}
      >
        <SurfaceMaterial
          color={LIFT_COLORS.tread}
          repeat={[6, 6]}
          roughness={0.9}
          surface="rubber"
        />
      </RoundedBox>
      <mesh
        position={[PLATE.wide / 2 - 0.03, PLATE.tall + 0.0005, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
      >
        <planeGeometry args={[SCREEN.wide, SCREEN.deep]} />
        <Matter color={LIFT_COLORS.screen} glow={0.25} of="plastic" />
      </mesh>
      {Arr.map(
        [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ] as const,
        ([x, z]) => (
          <mesh
            key={`${x}${z}`}
            position={[
              (x * (PLATE.wide - 0.05)) / 2,
              0.003,
              (z * (PLATE.deep - 0.05)) / 2,
            ]}
          >
            <cylinderGeometry args={[0.014, 0.016, 0.006, 16]} />
            <Matter of="rubber" />
          </mesh>
        )
      )}
    </group>
  );
}
