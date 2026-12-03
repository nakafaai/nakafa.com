import { RoundedBox } from "@react-three/drei";
import {
  SIGHT,
  sightDashes,
  sightPose,
} from "@repo/design-system/components/three/apparatus/gaze";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useMemo } from "react";

/**
 * A grounded laboratory eye-level sighting stand: heavy cast-iron base on
 * y = 0, brushed steel vertical height post, sliding anodised carriage with
 * a brass thumbscrew, and an anatomical observer eye mounted on the carriage
 * gazing straight toward `(targetX, targetY)`.
 *
 * @param eyeX - Horizontal x coordinate of the observer eye centre, in metres
 * @param eyeY - Vertical height of the observer eye above y = 0, in metres
 * @param postHeight - Total height of the vertical calibration rod, in metres
 * @param targetX - Horizontal x coordinate of the point the eye looks at
 * @param targetY - Vertical height of the point the eye looks at
 */
export function Sight({
  eyeX,
  eyeY,
  postHeight,
  targetX,
  targetY,
}: {
  readonly eyeX: number;
  readonly eyeY: number;
  readonly postHeight: number;
  readonly targetX: number;
  readonly targetY: number;
}) {
  const pose = sightPose({ eyeX, eyeY, targetX, targetY });
  const r = SIGHT.eyeRadius;

  return (
    <group>
      <group position={[pose.postX, 0, 0]}>
        <mesh castShadow position={[0, SIGHT.baseHeight / 2, 0]} receiveShadow>
          <cylinderGeometry
            args={[
              SIGHT.baseRadius * 0.92,
              SIGHT.baseRadius,
              SIGHT.baseHeight,
              32,
            ]}
          />
          <SurfaceMaterial
            bump={0.35}
            color={LABWARE_COLORS.castIron}
            metalness={0.75}
            roughness={0.58}
            surface="cast"
          />
        </mesh>
        <mesh
          castShadow
          position={[0, SIGHT.baseHeight + postHeight / 2, 0]}
          receiveShadow
        >
          <cylinderGeometry
            args={[SIGHT.postRadius, SIGHT.postRadius, postHeight, 20]}
          />
          <Matter of="steel" />
        </mesh>
        <mesh castShadow position={[0, SIGHT.baseHeight + postHeight, 0]}>
          <sphereGeometry args={[SIGHT.postRadius * 1.15, 16, 12]} />
          <Matter of="steel" />
        </mesh>
      </group>
      <group position={[pose.postX, eyeY, 0]}>
        <RoundedBox
          args={[0.015, 0.022, 0.016]}
          castShadow
          radius={0.002}
          receiveShadow
          smoothness={2}
        >
          <Matter color={INSTRUMENT_COLORS.anodised} of="anodised" />
        </RoundedBox>
        <mesh
          castShadow
          position={[-0.011, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.0055, 0.0055, 0.007, 24]} />
          <Matter finish="knurled" of="brass" />
        </mesh>
        <mesh
          castShadow
          position={[SIGHT.armReach / 2, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.0026, 0.0026, SIGHT.armReach, 14]} />
          <Matter of="steel" />
        </mesh>
      </group>
      <group position={[eyeX, eyeY, 0]} rotation={[0, 0, pose.pitch]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[r, 28, 20]} />
          <meshPhysicalMaterial
            clearcoat={1}
            clearcoatRoughness={0.04}
            color={LABWARE_COLORS.card}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[r * 0.72, 0, 0]} scale={[0.42, 1, 1]}>
          <sphereGeometry args={[r * 0.64, 24, 16]} />
          <meshPhysicalMaterial
            clearcoat={1}
            clearcoatRoughness={0.03}
            color={INSTRUMENT_COLORS.iris}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[r * 0.89, 0, 0]} scale={[0.3, 1, 1]}>
          <sphereGeometry args={[r * 0.32, 20, 14]} />
          <meshPhysicalMaterial
            clearcoat={1}
            clearcoatRoughness={0.02}
            color={getColor("ZINC", 950)}
            roughness={0.08}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * A 3D dashed optical sightline rendered as instanced glowing cylinders in a
 * single draw call, so it renders sharply in both the main bench view and
 * inside `<Inset>` render textures without screen-resolution artifacts.
 */
export function SightLine({
  color,
  dash = 0.011,
  from,
  gap = 0.007,
  radius = 0.0012,
  to,
}: {
  readonly color: string;
  readonly dash?: number;
  readonly from: readonly [number, number, number];
  readonly gap?: number;
  readonly radius?: number;
  readonly to: readonly [number, number, number];
}) {
  const placements = useMemo(
    () => sightDashes(from, to, { dash, gap, radius }),
    [dash, from, gap, radius, to]
  );
  if (placements.length === 0) {
    return null;
  }
  return (
    <Repeat placements={placements} shadows={false}>
      <cylinderGeometry args={[1, 1, 1, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.65}
        roughness={0.35}
      />
    </Repeat>
  );
}
