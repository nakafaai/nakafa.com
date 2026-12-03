import { RoundedBox } from "@react-three/drei";
import {
  DESK,
  deskLayout,
} from "@repo/design-system/components/three/apparatus/table";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/**
 * A solid-oak classroom desk of exact `width` and `depth` standing `height`
 * metres tall: its top surface sits at y = 0, its recessed dark-steel apron
 * and four tubular steel legs with rubber feet reach squarely to y = -height.
 * The legs are excluded from camera framing so the measured tabletop fills
 * the frame while remaining physically grounded on the floor below.
 *
 * @param depth - Front-to-back depth of the tabletop, in metres
 * @param height - Height from floor to tabletop surface, in metres
 * @param width - Exact measured left-to-right width of the tabletop, in metres
 */
export function Desk({
  depth = 0.56,
  height = 0.72,
  width,
}: {
  readonly depth?: number;
  readonly height?: number;
  readonly width: number;
}) {
  const layout = useMemo(
    () => deskLayout({ depth, height, width }),
    [depth, height, width]
  );

  return (
    <group>
      <RoundedBox
        args={[width, DESK.thick, depth]}
        castShadow
        position={[0, layout.topCenterY, 0]}
        radius={DESK.radius}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.3}
          coat={0.45}
          color={INSTRUMENT_COLORS.oak}
          repeat={[2.4, 1.1]}
          roughness={0.56}
          surface="wood"
        />
      </RoundedBox>
      <CameraBounds exclude>
        <group>
          <mesh castShadow position={[0, layout.apronCenterY, 0]} receiveShadow>
            <boxGeometry
              args={[layout.apronWidth, DESK.apron, layout.apronDepth]}
            />
            <Matter color={INSTRUMENT_COLORS.anodised} of="anodised" />
          </mesh>
          {Arr.map(layout.legs, ([x, z]) => (
            <group key={`${x}-${z}`} position={[x, 0, z]}>
              <mesh
                castShadow
                position={[0, layout.legCenterY, 0]}
                receiveShadow
              >
                <cylinderGeometry
                  args={[DESK.legRadius, DESK.legRadius, layout.legLength, 20]}
                />
                <Matter color={INSTRUMENT_COLORS.anodised} of="anodised" />
              </mesh>
              <mesh
                castShadow
                position={[0, layout.footCenterY, 0]}
                receiveShadow
              >
                <cylinderGeometry
                  args={[
                    DESK.legRadius * 1.15,
                    DESK.legRadius * 1.18,
                    DESK.foot,
                    20,
                  ]}
                />
                <SurfaceMaterial
                  color={LABWARE_COLORS.rubber}
                  roughness={0.88}
                  surface="rubber"
                />
              </mesh>
            </group>
          ))}
        </group>
      </CameraBounds>
    </group>
  );
}
