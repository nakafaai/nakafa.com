import { useFrame, useThree } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type {
  QuadratOrganism,
  SamplingMethod,
} from "@repo/design-system/components/contents/biology/quadrat/model";
import {
  SimulationTicker,
  simulationStep,
} from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import type { Blade } from "@repo/design-system/components/three/flora/blade";
import { Foliage } from "@repo/design-system/components/three/flora/foliage";
import { growSward } from "@repo/design-system/components/three/flora/habit";
import { SpecimenPlots } from "@repo/design-system/components/three/flora/specimen";
import {
  SurveyFlag,
  SurveyFrame,
  SurveyTape,
} from "@repo/design-system/components/three/flora/survey";
import { Tree } from "@repo/design-system/components/three/flora/tree";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useMemo, useRef } from "react";
import type { Group } from "three";

const PLOTS = [
  { id: "p6", x: -0.82, yaw: 0.5, z: 0.82 },
  { id: "p0", x: -0.82, yaw: 0.2, z: -0.82 },
  { id: "p1", x: 0, yaw: 1.1, z: -0.82 },
  { id: "p2", x: 0.82, yaw: 2.3, z: -0.82 },
  { id: "p3", x: -0.82, yaw: 0.8, z: 0 },
  { id: "p4", x: 0, yaw: 1.7, z: 0 },
  { id: "p5", x: 0.82, yaw: 2.9, z: 0 },
  { id: "p7", x: 0, yaw: 1.9, z: 0.82 },
  { id: "p8", x: 0.82, yaw: 2.6, z: 0.82 },
] as const;

/** One blade of meadow grass: narrow, keeled along its midrib and arching to its tip. */
const GRASS: Blade = {
  arch: 0.38,
  columns: 2,
  fold: 0.55,
  length: 1,
  outline: "linear",
  relief: 0,
  rows: 6,
  teeth: 0,
  veins: 1,
  wave: 0,
  width: 0.075,
};

const SURVEY = {
  x: { max: 1.4, min: -1.24 },
  y: { max: 0.45, min: 0 },
  z: { max: 1.2, min: -1.2 },
} as const;

/** Places the quadrat frame label beside its frame without touching the static survey labels. */
function frameLabelOffset(
  x: number,
  z: number
): readonly [number, number, number] {
  if (z < 0) {
    return x < 0 ? [0, 0.06, 0.44] : [0, 0.08, -0.46];
  }
  if (z === 0) {
    return [0, 0.16, -0.46];
  }
  if (x < 0) {
    return [0, 0.04, 0.44];
  }
  return x === 0 ? [-0.36, 0.04, 0.44] : [-0.62, 0.04, 0.04];
}

export function QuadratSamplingScene({
  method,
  organism,
  parts,
  quadratCount,
}: {
  readonly method: SamplingMethod;
  readonly organism: QuadratOrganism;
  readonly parts: Readonly<
    Record<
      "canopy" | "gridPlot" | "markerFlag" | "quadratFrame" | "transectLine",
      string
    >
  >;
  readonly quadratCount: number;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const frame = useRef<Group>(null);
  const frameLabel = useRef<Group>(null);
  const phase = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const sward = useMemo(
    () => growSward({ blade: 0.027, count: 12_000, radius: 2.85, seed: 5 }),
    []
  );
  const ink = useLabelInk();
  const belt = method === "beltTransect";
  const count = Math.min(
    PLOTS.length,
    Math.max(2, Math.round(quadratCount / 2))
  );
  const active = belt ? PLOTS[5] : PLOTS[0];
  const activeLabel = frameLabelOffset(active.x, active.z);

  useVisualStop(() => {
    phase.current = 0;
    frame.current?.position.set(active.x, 0, active.z);
    frameLabel.current?.position.set(
      activeLabel[0],
      activeLabel[1],
      activeLabel[2]
    );
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing || frame.current === null) {
      return;
    }
    phase.current += simulationStep(delta) * 1.4;
    const step = Math.floor(phase.current);
    const plot = belt ? PLOTS[((step + 1) % 3) + 4] : PLOTS[step % count];
    const offset = frameLabelOffset(plot.x, plot.z);
    frame.current.position.set(plot.x, 0, plot.z);
    frameLabel.current?.position.set(offset[0], offset[1], offset[2]);
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.3, 3.8, 3.3]}
        cameraTarget={[0, 0.2, -0.12]}
        fov={34}
        framing="content"
      />

      <CameraBounds bounds={SURVEY}>
        <group position={[0, 0, 0.39]}>
          <SurveyTape marked={belt} />
        </group>
        <SpecimenPlots plots={PLOTS} seed={21} specimen={organism} />
        {Arr.map(PLOTS, (plot, index) => {
          const sampled = belt ? plot.z === 0 : index < count;
          return sampled ? (
            <group key={plot.id} position={[plot.x + 0.28, 0, plot.z + 0.21]}>
              <SurveyFlag />
            </group>
          ) : null;
        })}
        <group position={[1.24, 0, 0.17]}>
          <SurveyFlag boundary />
        </group>
      </CameraBounds>

      <group position={[active.x, 0, active.z]} ref={frame}>
        <CameraBounds exclude>
          <SurveyFrame />
        </CameraBounds>
        <group
          position={[activeLabel[0], activeLabel[1], activeLabel[2]]}
          ref={frameLabel}
        >
          <ThreeLabel
            anchorY="middle"
            color={ink}
            fontSize="compact"
            position={[0, 0, 0]}
            visible={!playing}
          >
            {parts.quadratFrame}
          </ThreeLabel>
        </group>
      </group>

      <CameraBounds>
        <group position={[-0.66, 0, -1.34]} scale={0.74}>
          <Tree habit="broadleaf" seed={24} />
        </group>
      </CameraBounds>

      <CameraBounds exclude>
        <Foliage
          blade={GRASS}
          deep={FLORA_COLORS.grassDeep}
          leaves={sward}
          sun={FLORA_COLORS.grassTip}
          sway={0.16}
        />
      </CameraBounds>

      <ThreeLabel
        anchorX="left"
        color={ink}
        fontSize="compact"
        position={[-0.24, 0.9, -1.48]}
      >
        {parts.canopy}
      </ThreeLabel>
      <ThreeLabel
        anchorX="right"
        anchorY="top"
        color={ink}
        fontSize="compact"
        position={[1.38, 0.34, 0.17]}
      >
        {parts.markerFlag}
      </ThreeLabel>
      <ThreeLabel
        anchorY="top"
        color={ink}
        fontSize="compact"
        position={[0.66, 0.025, 0.45]}
      >
        {parts.transectLine}
      </ThreeLabel>
      <ThreeLabel
        anchorY="top"
        color={ink}
        fontSize="compact"
        position={[0.78, 0.015, 1.12]}
      >
        {parts.gridPlot}
      </ThreeLabel>
    </group>
  );
}
