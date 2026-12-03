import { useFrame } from "@react-three/fiber";
import type { LeafLayer } from "@repo/design-system/components/contents/biology/lamina/model";
import { leafLayerSpec } from "@repo/design-system/components/contents/biology/lamina/model";
import {
  SimulationTicker,
  simulationStep,
} from "@repo/design-system/components/contents/simulation/ticker";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { LeafSection } from "@repo/design-system/components/three/flora/lamina";
import { LAYERS } from "@repo/design-system/components/three/flora/mesophyll";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { FOLIAGE_COLORS } from "@repo/design-system/lib/material/foliage";
import { useRef } from "react";
import type { Group } from "three";

export function LeafLaminaScene({
  activeLayer,
  parts,
}: {
  readonly activeLayer: LeafLayer;
  readonly parts: Readonly<
    Record<
      "airSpace" | "chloroplast" | "guardCell" | "phloem" | "xylem",
      string
    >
  >;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const specimen = useRef<Group>(null);
  const phase = useRef(0);
  const focus = leafLayerSpec(activeLayer);

  useVisualStop(() => {
    phase.current = 0;
    if (specimen.current !== null) {
      specimen.current.rotation.y = 0;
    }
  });

  useFrame((_, delta) => {
    if (!playing || specimen.current === null) {
      return;
    }
    phase.current += simulationStep(delta) * 0.45;
    specimen.current.rotation.y = Math.sin(phase.current) * 0.12;
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.28, 1.05, 2.8]}
        cameraTarget={[0, 0.49, 0]}
        fov={34}
        framing="content"
      />
      <group position={[0, -LAYERS.lower, 0]} ref={specimen}>
        <CameraBounds
          bounds={{
            x: { min: -0.97, max: 0.84 },
            y: { min: LAYERS.lower, max: LAYERS.top },
            z: { min: -0.43, max: 0.43 },
          }}
        >
          <LeafSection activeLayer={activeLayer} focusY={focus.focusY} />
        </CameraBounds>
        <CameraBounds exclude>
          <ArrowHelper
            color={FOLIAGE_COLORS.labelInk}
            from={[-0.53, 1.205, 0.45]}
            lineWidth={1.5}
            showArrow={false}
            to={[-0.55, 0.92, 0.43]}
          />
          <ArrowHelper
            color={FOLIAGE_COLORS.labelInk}
            from={[-0.53, 0.12, 0.5]}
            lineWidth={1.5}
            showArrow={false}
            to={[-0.42, 0.36, 0.46]}
          />
        </CameraBounds>
        <ThreeLabel
          anchorY="bottom"
          color={FOLIAGE_COLORS.labelInk}
          fontSize="compact"
          position={[-0.53, 1.24, 0.42]}
        >
          {parts.chloroplast}
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={FOLIAGE_COLORS.labelInk}
          fontSize="compact"
          position={[-0.53, 0.09, 0.51]}
        >
          {parts.airSpace}
        </ThreeLabel>
        <ThreeLabel
          anchorX="left"
          color={FOLIAGE_COLORS.labelInk}
          fontSize="compact"
          position={[0.25, 0.67, 0.49]}
        >
          {parts.xylem}
        </ThreeLabel>
        <ThreeLabel
          anchorX="left"
          color={FOLIAGE_COLORS.labelInk}
          fontSize="compact"
          position={[0.25, 0.46, 0.49]}
        >
          {parts.phloem}
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={FOLIAGE_COLORS.labelInk}
          fontSize="compact"
          position={[0.43, 0.02, 0.52]}
        >
          {parts.guardCell}
        </ThreeLabel>
      </group>
    </group>
  );
}
