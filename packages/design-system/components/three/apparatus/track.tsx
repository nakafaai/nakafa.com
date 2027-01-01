import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  TRACK,
  TROLLEY,
  trackScaleSheet,
  trolleyWheelAngle,
} from "@repo/design-system/components/three/apparatus/cart";
import { PrintFace } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { ExtrudeGeometry, Shape } from "three";

/** Positions of the four rubber levelling feet along and across the track, in metres. */
const FOOT_Z = [-0.042, 0.042] as const;

/** Wheel coordinates on the trolley chassis: [x, z] in metres. */
const WHEELS = [
  [-TROLLEY.axleOffset, -TROLLEY.wheelTrack],
  [-TROLLEY.axleOffset, TROLLEY.wheelTrack],
  [TROLLEY.axleOffset, -TROLLEY.wheelTrack],
  [TROLLEY.axleOffset, TROLLEY.wheelTrack],
] as const;

/** Cross-section of the extruded anodised-aluminium track beam, standing from y = footHeight to y = deckY. */
function trackProfile() {
  const halfBottom = TRACK.width / 2;
  const halfTop = TRACK.topWidth / 2;
  const beamHeight = TRACK.deckY - TRACK.footHeight;
  const section = new Shape();
  section.moveTo(-halfBottom, 0);
  section.lineTo(halfBottom, 0);
  section.lineTo(halfBottom, 0.006);
  section.lineTo(halfTop, beamHeight);
  section.lineTo(-halfTop, beamHeight);
  section.lineTo(-halfBottom, 0.006);
  section.closePath();
  return section;
}

/**
 * An extruded anodised-aluminium laboratory dynamics track standing flush on
 * y = 0, running from x = 0 to x = `length` metres, with rubber levelling
 * feet, twin brushed-steel wheel rails, end bumpers, and an engraved metric
 * scale along its sloped front face.
 *
 * @param length - Track length in metres (defaults to `TRACK.length`)
 */
export function DynamicsTrack({
  length = TRACK.length,
}: {
  readonly length?: number;
}) {
  const format = usePrintNumber();
  const geometry = useMemo(
    () =>
      new ExtrudeGeometry(trackProfile(), {
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.0015,
        bevelThickness: 0.0015,
        depth: length,
      }),
    [length]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const scale = useMemo(
    () => trackScaleSheet(length, INSTRUMENT_COLORS.paper, format),
    [format, length]
  );

  const flankHeight = TRACK.deckY - TRACK.footHeight - 0.006;
  const flankRun = (TRACK.width - TRACK.topWidth) / 2;
  const flankTilt = Math.atan2(flankRun, flankHeight);

  return (
    <group>
      {Arr.map([0.09, length - 0.09] as const, (footX) =>
        Arr.map(FOOT_Z, (footZ) => (
          <mesh
            castShadow
            key={`${footX}:${footZ}`}
            position={[footX, TRACK.footHeight / 2, footZ]}
          >
            <cylinderGeometry args={[0.012, 0.014, TRACK.footHeight, 24]} />
            <SurfaceMaterial
              color={LABWARE_COLORS.rubber}
              roughness={0.88}
              surface="rubber"
            />
          </mesh>
        ))
      )}
      <mesh
        castShadow
        geometry={geometry}
        position={[0, TRACK.footHeight, 0]}
        receiveShadow
        rotation={[0, Math.PI / 2, 0]}
      >
        <SurfaceMaterial
          bump={0.28}
          color={INSTRUMENT_COLORS.anodised}
          metalness={0.85}
          repeat={[2, length * 3]}
          roughness={0.42}
          surface="brushed"
        />
      </mesh>
      {Arr.map([-TROLLEY.wheelTrack, TROLLEY.wheelTrack] as const, (railZ) => (
        <mesh
          key={railZ}
          position={[length / 2, TRACK.deckY + 0.0008, railZ]}
          receiveShadow
        >
          <boxGeometry args={[length - 0.02, 0.0016, 0.006]} />
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.satinChrome}
            metalness={1}
            repeat={[length * 4, 1]}
            roughness={0.28}
            surface="brushed"
          />
        </mesh>
      ))}
      <group
        position={[
          length / 2,
          TRACK.footHeight + 0.006 + flankHeight / 2,
          (TRACK.width + TRACK.topWidth) / 4 + 0.0022,
        ]}
        rotation={[-flankTilt, 0, 0]}
      >
        <PrintFace sheet={scale} stock="engraving" />
      </group>
      {Arr.map([0.012, length - 0.012] as const, (endX) => (
        <RoundedBox
          args={[0.016, 0.036, TRACK.topWidth - 0.006]}
          castShadow
          key={endX}
          position={[endX, TRACK.deckY + 0.018, 0]}
          radius={0.003}
          receiveShadow
          smoothness={3}
        >
          <SurfaceMaterial
            color={LABWARE_COLORS.rubber}
            roughness={0.86}
            surface="rubber"
          />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * A machined laboratory dynamics trolley riding on `DynamicsTrack` with four
 * flanged rotating wheels and a matte-black vertical interrupt card mounted in
 * a brass clamp. Position and wheel rotation update imperatively in `useFrame`
 * from `cardX` with zero React re-renders.
 *
 * @param cardX - Getter returning the interrupt card's horizontal coordinate along the track, in metres
 * @param card - Whether the interrupt card stands in its clamp, as it does for photogates
 */
export function DynamicsTrolley({
  card = true,
  cardX,
}: {
  readonly card?: boolean;
  readonly cardX: () => number;
}) {
  const trolleyRef = useRef<Group>(null);
  const wheelRefs = useRef<(Group | null)[]>([]);

  const syncPose = () => {
    const x = cardX();
    if (trolleyRef.current !== null) {
      trolleyRef.current.position.x = x;
    }
    const angle = trolleyWheelAngle(x);
    for (const wheel of wheelRefs.current) {
      if (wheel !== null) {
        wheel.rotation.z = angle;
      }
    }
  };

  useLayoutEffect(syncPose, [cardX]);
  useFrame(syncPose);

  const bodyBottom = TRACK.deckY + TROLLEY.clearance;
  const bodyTop = bodyBottom + TROLLEY.bodyHeight;
  const clampTop = bodyTop + 0.008;

  return (
    <group ref={trolleyRef}>
      <RoundedBox
        args={[TROLLEY.bodyLength, TROLLEY.bodyHeight, TROLLEY.bodyWidth]}
        castShadow
        position={[0, bodyBottom + TROLLEY.bodyHeight / 2, 0]}
        radius={0.005}
        receiveShadow
        smoothness={4}
      >
        <SurfaceMaterial
          bump={0.22}
          coat={0.45}
          color={INSTRUMENT_COLORS.trolleyPaint}
          metalness={0.25}
          repeat={[2, 1]}
          roughness={0.34}
          surface="paint"
        />
      </RoundedBox>
      <mesh castShadow position={[0, bodyTop + 0.004, 0]}>
        <boxGeometry args={[0.028, 0.008, 0.02]} />
        <SurfaceMaterial
          color={INSTRUMENT_COLORS.brass}
          metalness={1}
          roughness={0.28}
          surface="brushed"
        />
      </mesh>
      <mesh
        castShadow
        position={[0, bodyTop + 0.004, 0.014]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.005, 0.005, 0.008, 20]} />
        <SurfaceMaterial
          color={INSTRUMENT_COLORS.brass}
          metalness={1}
          repeat={[6, 1]}
          roughness={0.3}
          surface="knurl"
        />
      </mesh>
      {card ? (
        <mesh
          castShadow
          position={[0, clampTop + TROLLEY.cardHeight / 2, 0]}
          receiveShadow
        >
          <boxGeometry
            args={[
              TROLLEY.cardWidth,
              TROLLEY.cardHeight,
              TROLLEY.cardThickness,
            ]}
          />
          <SurfaceMaterial
            bump={0.18}
            color={LABWARE_COLORS.bezel}
            roughness={0.78}
            surface="plastic"
          />
        </mesh>
      ) : null}
      {Arr.map(WHEELS, ([wx, wz], index) => (
        <group
          key={`${wx}:${wz}`}
          position={[wx, TRACK.deckY + TROLLEY.wheelRadius, wz]}
          ref={(group) => {
            wheelRefs.current[index] = group;
          }}
        >
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry
              args={[TROLLEY.wheelRadius, TROLLEY.wheelRadius, 0.008, 28]}
            />
            <SurfaceMaterial
              color={INSTRUMENT_COLORS.satinChrome}
              metalness={1}
              roughness={0.28}
              surface="machined"
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0045, 0.0045, 0.011, 16]} />
            <SurfaceMaterial
              color={INSTRUMENT_COLORS.brass}
              metalness={1}
              roughness={0.3}
              surface="brushed"
            />
          </mesh>
          <mesh position={[0, TROLLEY.wheelRadius * 0.55, 0]}>
            <boxGeometry args={[0.0022, TROLLEY.wheelRadius * 0.6, 0.009]} />
            <meshStandardMaterial
              color={INSTRUMENT_COLORS.gripPad}
              roughness={0.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
