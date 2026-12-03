import { useFrame, useThree } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type { LiftForce } from "@repo/design-system/components/contents/biology/xylem/model";
import { evaluateXylemLift } from "@repo/design-system/components/contents/biology/xylem/model";
import {
  SimulationTicker,
  simulationStep,
} from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { SapDroplet } from "@repo/design-system/components/three/flora/sap";
import { XylemVesselCutaway } from "@repo/design-system/components/three/flora/vessel";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

const COHESION_BEADS = [0, 0.25, 0.5, 0.75] as const;

function placeWater(group: Group | null, phase: number, columnHeight: number) {
  if (group === null) {
    return;
  }
  for (let index = 0; index < COHESION_BEADS.length; index += 1) {
    const t = (phase + Number(COHESION_BEADS[index])) % 1;
    group.children[index]?.position.set(
      0,
      0.22 + t * (columnHeight - 0.06),
      0.138
    );
  }
}

export function XylemCohesionScene({
  force,
  heightMeters,
  parts,
}: {
  readonly force: LiftForce;
  readonly heightMeters: number;
  readonly parts: Readonly<
    Record<
      "cohesionBond" | "ligninWall" | "rootCell" | "stoma" | "waterColumn",
      string
    >
  >;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const ink = useLabelInk();
  const chainRef = useRef<Group>(null);
  const phaseRef = useRef(0);
  const lift = evaluateXylemLift(force, heightMeters);

  const columnRatio = Math.min(
    1,
    lift.maxReachMeters / Math.max(1, heightMeters)
  );
  const columnHeight = 0.24 + columnRatio * 0.74;
  const invalidate = useThree((state) => state.invalidate);
  useVisualStop(() => {
    phaseRef.current = 0;
    placeWater(chainRef.current, 0, columnHeight);
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    phaseRef.current =
      (phaseRef.current + simulationStep(delta) * lift.flowSpeed * 0.55) % 1;
    placeWater(chainRef.current, phaseRef.current, columnHeight);
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.14, 1.31, 3.4]}
        cameraTarget={[0, 0.76, 0]}
        fov={34}
        framing="content"
      />
      <CameraBounds
        bounds={{
          x: { min: -0.69, max: 0.69 },
          y: { min: 0, max: 1.57 },
          z: { min: -0.62, max: 0.62 },
        }}
      >
        <XylemVesselCutaway
          columnHeight={columnHeight}
          reachesTop={lift.reachesTop}
        />

        {/* Rising cohesive H2O droplets linked by glowing hydrogen-bond strands */}
        <group ref={chainRef}>
          {Arr.map(COHESION_BEADS, (offset) => (
            <group
              key={offset}
              position={[0, 0.22 + offset * (columnHeight - 0.06), 0.138]}
            >
              <SapDroplet fluid="water" />
            </group>
          ))}
        </group>
      </CameraBounds>
      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[0.26, 1.42, 0.14]}
      >
        <span>{parts.stoma}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[0.24, 0.94, 0.1]}
      >
        <span>{parts.ligninWall}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="right"
        color={ink}
        fontSize="compact"
        position={[-0.22, 0.69, 0.1]}
      >
        <span>{parts.waterColumn}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[0.15, 0.47, 0.18]}
      >
        <span>{parts.cohesionBond}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="right"
        color={ink}
        fontSize="compact"
        position={[-0.54, 0.18, 0.27]}
      >
        <span>{parts.rootCell}</span>
      </ThreeLabel>
    </group>
  );
}
