import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  beamState,
  PHOTOGATE,
  PHOTOGATE_JACK,
  TRACK,
} from "@repo/design-system/components/three/apparatus/cart";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useLayoutEffect, useRef } from "react";
import type { Mesh, MeshStandardMaterial } from "three";
import { AdditiveBlending, Color, DoubleSide } from "three";

/** Preallocated LED colours so `useFrame` never parses hex strings per frame. */
const LED_LIT = new Color(INSTRUMENT_COLORS.laserBeam);
const LED_DIM = new Color(INSTRUMENT_COLORS.caseShell);

/**
 * A U-frame optical light gate (photogate) clamped solidly onto y = 0 astride
 * a `DynamicsTrack` at coordinate `at` metres: anodised aluminium bridge and
 * twin arms, brass locking thumbscrew, recessed emitter and detector lenses,
 * a live red laser beam that terminates physically on the trolley's interrupt
 * card whenever broken, a laser hit dot on the card face, and a front receiver
 * status LED.
 *
 * @param at - Coordinate of the photogate along the track, in metres
 * @param cardX - Getter returning the interrupt card's horizontal coordinate along the track, in metres
 */
export function Photogate({
  at,
  cardX,
}: {
  readonly at: number;
  readonly cardX: () => number;
}) {
  const coreRef = useRef<Mesh>(null);
  const haloRef = useRef<Mesh>(null);
  const spotRef = useRef<Mesh>(null);
  const ledRef = useRef<MeshStandardMaterial>(null);

  const syncBeam = () => {
    const state = beamState(cardX(), at);
    if (coreRef.current !== null) {
      coreRef.current.position.z = state.midZ;
      coreRef.current.scale.y = state.length;
    }
    if (haloRef.current !== null) {
      haloRef.current.position.z = state.midZ;
      haloRef.current.scale.y = state.length;
    }
    if (spotRef.current !== null) {
      spotRef.current.visible = state.cut;
      spotRef.current.position.z = state.endZ - 0.0006;
    }
    const led = ledRef.current;
    if (led !== null) {
      led.color.copy(state.cut ? LED_DIM : LED_LIT);
      led.emissive.copy(LED_LIT);
      led.emissiveIntensity = state.cut ? 0.06 : 2.6;
    }
  };

  useLayoutEffect(syncBeam, [at, cardX]);
  useFrame(syncBeam);

  const backArmHeight = PHOTOGATE.bridgeBottomY - TRACK.footHeight;
  const backArmCenterY = TRACK.footHeight + backArmHeight / 2;
  const frontArmBottom = PHOTOGATE.beamY - 0.024;
  const frontArmHeight = PHOTOGATE.bridgeBottomY - frontArmBottom;
  const frontArmCenterY = frontArmBottom + frontArmHeight / 2;
  const bridgeHeight = PHOTOGATE.bridgeTopY - PHOTOGATE.bridgeBottomY;
  const bridgeDepth = PHOTOGATE.armZ * 2 + PHOTOGATE.armDepth;

  return (
    <group position={[at, 0, 0]}>
      <RoundedBox
        args={[0.036, TRACK.deckY + 0.008, 0.034]}
        castShadow
        position={[0, (TRACK.deckY + 0.008) / 2, -PHOTOGATE.armZ - 0.004]}
        radius={0.003}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.35}
          color={LABWARE_COLORS.castIron}
          metalness={0.7}
          repeat={[2, 2]}
          roughness={0.5}
          surface="cast"
        />
      </RoundedBox>
      <mesh
        castShadow
        position={[0, TRACK.deckY * 0.62, -PHOTOGATE.armZ - 0.025]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.008, 0.008, 0.012, 24]} />
        <SurfaceMaterial
          color={INSTRUMENT_COLORS.brass}
          metalness={1}
          repeat={[8, 1]}
          roughness={0.3}
          surface="knurl"
        />
      </mesh>
      <RoundedBox
        args={[PHOTOGATE.armWidth, backArmHeight, PHOTOGATE.armDepth]}
        castShadow
        position={[0, backArmCenterY, -PHOTOGATE.armZ]}
        radius={0.003}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.25}
          color={INSTRUMENT_COLORS.anodised}
          metalness={0.75}
          repeat={[1, 4]}
          roughness={0.42}
          surface="anodised"
        />
      </RoundedBox>
      <RoundedBox
        args={[PHOTOGATE.armWidth, frontArmHeight, PHOTOGATE.armDepth]}
        castShadow
        position={[0, frontArmCenterY, PHOTOGATE.armZ]}
        radius={0.003}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.25}
          color={INSTRUMENT_COLORS.anodised}
          metalness={0.75}
          repeat={[1, 2]}
          roughness={0.42}
          surface="anodised"
        />
      </RoundedBox>
      <RoundedBox
        args={[PHOTOGATE.armWidth, bridgeHeight, bridgeDepth]}
        castShadow
        position={[0, PHOTOGATE.bridgeBottomY + bridgeHeight / 2, 0]}
        radius={0.003}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.25}
          color={INSTRUMENT_COLORS.anodised}
          metalness={0.75}
          repeat={[1, 3]}
          roughness={0.42}
          surface="anodised"
        />
      </RoundedBox>
      <mesh
        castShadow
        position={[
          PHOTOGATE_JACK[0],
          PHOTOGATE_JACK[1] + 0.004,
          PHOTOGATE_JACK[2],
        ]}
      >
        <cylinderGeometry args={[0.0055, 0.006, 0.008, 20]} />
        <SurfaceMaterial
          color={LABWARE_COLORS.nickel}
          metalness={1}
          roughness={0.26}
          surface="brushed"
        />
      </mesh>
      <mesh
        position={[0, PHOTOGATE.beamY, PHOTOGATE.emitterLensZ - 0.002]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.005, 0.0055, 0.005, 20]} />
        <SurfaceMaterial
          color={LABWARE_COLORS.nickel}
          metalness={1}
          roughness={0.26}
          surface="brushed"
        />
      </mesh>
      <mesh
        position={[0, PHOTOGATE.beamY, PHOTOGATE.receiverLensZ + 0.002]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.005, 0.0055, 0.005, 20]} />
        <SurfaceMaterial
          color={LABWARE_COLORS.nickel}
          metalness={1}
          roughness={0.26}
          surface="brushed"
        />
      </mesh>
      <mesh
        position={[
          0,
          PHOTOGATE.beamY,
          PHOTOGATE.armZ + PHOTOGATE.armDepth / 2 + 0.002,
        ]}
      >
        <sphereGeometry args={[0.0052, 20, 14]} />
        <meshStandardMaterial
          color={INSTRUMENT_COLORS.laserBeam}
          emissive={INSTRUMENT_COLORS.laserBeam}
          emissiveIntensity={2.6}
          ref={ledRef}
          roughness={0.25}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[0, PHOTOGATE.beamY, 0]}
        ref={coreRef}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.0016, 0.0016, 1, 14]} />
        <meshBasicMaterial
          color={INSTRUMENT_COLORS.laserBeam}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[0, PHOTOGATE.beamY, 0]}
        ref={haloRef}
        renderOrder={6}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.0052, 0.0052, 1, 14]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color={INSTRUMENT_COLORS.laserBeam}
          depthWrite={false}
          opacity={0.26}
          toneMapped={false}
          transparent
        />
      </mesh>
      <mesh
        position={[0, PHOTOGATE.beamY, 0]}
        ref={spotRef}
        renderOrder={7}
        visible={false}
      >
        <circleGeometry args={[0.0065, 20]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color={INSTRUMENT_COLORS.laserBeam}
          depthWrite={false}
          opacity={0.9}
          side={DoubleSide}
          toneMapped={false}
          transparent
        />
      </mesh>
    </group>
  );
}
