import { useFrame, useThree } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type { RingMode } from "@repo/design-system/components/contents/biology/phloem/model";
import { evaluatePhloemFlow } from "@repo/design-system/components/contents/biology/phloem/model";
import {
  SimulationTicker,
  simulationStep,
} from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { SapDroplet } from "@repo/design-system/components/three/flora/sap";
import { PhloemVascularBundle } from "@repo/design-system/components/three/flora/sieve";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

const SUCROSE_DROPS = [0, 0.25, 0.5, 0.75] as const;

function placeSucrose(group: Group | null, phase: number, travel: number) {
  if (group === null) {
    return;
  }
  for (let index = 0; index < SUCROSE_DROPS.length; index += 1) {
    const t = (phase + Number(SUCROSE_DROPS[index])) % 1;
    group.children[index]?.position.set(0, 1.16 - t * travel, 0.08);
  }
}

export function PhloemTranslocationScene({
  mode,
  parts,
  sourceSucrose,
}: {
  readonly mode: RingMode;
  readonly parts: Readonly<
    Record<
      "companionCell" | "sievePlate" | "sieveTube" | "sucrose" | "xylem",
      string
    >
  >;
  readonly sourceSucrose: number;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const ink = useLabelInk();
  const sucroseRef = useRef<Group>(null);
  const phaseRef = useRef(0);
  const flow = evaluatePhloemFlow(mode, sourceSucrose);

  const travel = mode === "ringed" ? 0.4 : 0.96;
  const invalidate = useThree((state) => state.invalidate);
  useVisualStop(() => {
    phaseRef.current = 0;
    placeSucrose(sucroseRef.current, 0, travel);
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    phaseRef.current =
      (phaseRef.current + simulationStep(delta) * flow.flowRate * 0.6) % 1;
    placeSucrose(sucroseRef.current, phaseRef.current, travel);
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.15, 1.32, 3.4]}
        cameraTarget={[0, 0.76, 0]}
        fov={34}
        framing="content"
      />
      <CameraBounds
        bounds={{
          x: { min: -0.61, max: 0.77 },
          y: { min: 0, max: 1.56 },
          z: { min: -0.3, max: 0.25 },
        }}
      >
        <PhloemVascularBundle
          bulgeScale={flow.bulgeScale}
          ringed={mode === "ringed"}
        />

        {/* Flowing translucent golden sucrose-solution droplets */}
        <group ref={sucroseRef}>
          {Arr.map(SUCROSE_DROPS, (offset) => {
            const y = 1.16 - offset * travel;
            return (
              <group key={offset} position={[0, y, 0.08]}>
                <SapDroplet fluid="sucrose" />
              </group>
            );
          })}
        </group>
      </CameraBounds>
      <ThreeLabel
        anchorX="right"
        color={ink}
        fontSize="compact"
        position={[-0.52, 1.02, 0.08]}
      >
        <span>{parts.xylem}</span>
      </ThreeLabel>
      <ThreeLabel color={ink} fontSize="compact" position={[-0.08, 1.28, 0.2]}>
        <span>{parts.sieveTube}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="right"
        color={ink}
        fontSize="compact"
        position={[-0.18, 0.72, 0.13]}
      >
        <span>{parts.sievePlate}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[0.34, 0.94, 0.12]}
      >
        <span>{parts.companionCell}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[0.17, 0.76, 0.16]}
      >
        <span>{parts.sucrose}</span>
      </ThreeLabel>
    </group>
  );
}
