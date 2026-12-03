import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  HAIR_DIAMETER,
  hairReading,
  OBJECTIVES,
  ObjectiveSchema,
  RETICLE_DIVISIONS,
} from "@repo/design-system/components/contents/physics/measurement/microscope/reticle";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { STAGE } from "@repo/design-system/components/three/optic/compound";
import { CompoundMicroscope } from "@repo/design-system/components/three/optic/microscope";
import { OcularReticle } from "@repo/design-system/components/three/optic/reticle";
import { ObjectiveTurret } from "@repo/design-system/components/three/optic/turret";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { REAGENT_COLORS } from "@repo/design-system/lib/material/reagent";
import { Array as Arr, Option } from "effect";
import { useEffect, useRef } from "react";

/** Active objective key of the microscope scale lab. */
type Objective = typeof ObjectiveSchema.Type;

/** Revolving nosepiece powers mounted on the DIN 45 mm turret. */
const TURRET_POWERS = [4, 10, 40] as const;

/** Seconds each objective holds while the visual card plays automatically. */
const OBJECTIVE_HOLD = 2.4;

/** Where the compound microscope stands on the epoxy bench, in metres. */
const STAND = { at: [-0.155, 0, 0] as const, yaw: 0.34 } as const;

/** Framed ocular reticle inset hovering neatly beside the microscope eyepiece. */
const VIEW = {
  aspect: 1,
  at: [0.165, 0.195, 0.01] as const,
  look: [0, 0, 0] as const,
  size: 0.275,
  span: 2.14,
  yaw: -0.12,
} as const;

/** World coordinate of one corner of the ocular inset bezel (`sx`, `sy` in -1..1). */
function bezelCorner(sx: -1 | 1, sy: -1 | 1) {
  const border = VIEW.size * LENS.frame;
  const halfWidth = (VIEW.size * VIEW.aspect) / 2 + border;
  const halfHeight = VIEW.size / 2 + border;
  const localX = sx * halfWidth;
  return [
    VIEW.at[0] + localX * Math.cos(VIEW.yaw),
    VIEW.at[1] + sy * halfHeight,
    VIEW.at[2] - localX * Math.sin(VIEW.yaw),
  ] as const;
}

/** Upper and lower sightlines tying the inclined eyepiece rim to the ocular reticle inset. */
const SIGHT_TOP = [[-0.122, 0.362, 0.068], bezelCorner(-1, 1)] as const;
const SIGHT_BOTTOM = [[-0.128, 0.342, 0.072], bezelCorner(-1, -1)] as const;

/** Top corner of the bezel used to place the reading caption and camera envelope. */
const BEZEL_TOP = bezelCorner(1, 1);

/** Subject envelope framed by `CameraControls` at every viewport width. */
const FRAME = {
  x: { max: BEZEL_TOP[0] + 0.02, min: STAND.at[0] - 0.12 },
  y: { max: Math.max(0.39, BEZEL_TOP[1] + 0.055), min: 0 },
  z: { max: 0.13, min: -0.13 },
} as const;

/**
 * DIN 45 mm compound microscope on the laboratory bench paired with a framed
 * circular ocular reticle inset. Switching objectives rotates the real
 * parfocal nosepiece turret to the active ISO-banded lens while the eyepiece
 * inset smoothly zooms the hair shaft across the fixed 100-division reticle.
 *
 * @param objective - Active objective setting (`low`, `medium`, or `high`)
 * @param onObjective - Advances the active objective while the card plays
 */
export function MicroscopeScene({
  objective,
  onObjective,
}: {
  readonly objective: Objective;
  readonly onObjective: (next: Objective) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const playing = useVisualScene((card) => card.playing, false);
  const fixed = useFixed();
  const held = useRef(0);
  const previousObjective = useRef(objective);
  const { division, power } = OBJECTIVES[objective];
  const { diameter, figures } = hairReading(objective);
  const roundedDiameter =
    Math.round(diameter * 10 ** (figures - 2)) / 10 ** (figures - 2);

  useEffect(() => {
    if (previousObjective.current !== objective) {
      previousObjective.current = objective;
      held.current = 0;
      invalidate();
    }
  }, [invalidate, objective]);

  useVisualStop(() => {
    held.current = 0;
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    held.current += Math.min(delta, 0.1);
    if (held.current >= OBJECTIVE_HOLD) {
      held.current = 0;
      const order = ObjectiveSchema.literals;
      const currentIndex = Option.getOrElse(
        Arr.findFirstIndex(order, (item) => item === objective),
        () => 0
      );
      const next = order[(currentIndex + 1) % order.length] ?? "medium";
      onObjective(next);
    }
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.04, 0.26, 0.78]}
        cameraTarget={[0.02, 0.19, 0]}
        fov={34}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <group position={STAND.at} rotation={[0, STAND.yaw, 0]}>
          <CompoundMicroscope>
            <ObjectiveTurret objective={power} objectives={TURRET_POWERS} />
          </CompoundMicroscope>
        </group>
        <mesh>
          <Sweep path={SIGHT_TOP} radius={0.0009} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={SIGHT_BOTTOM} radius={0.0009} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <Inset
          aspect={VIEW.aspect}
          at={VIEW.at}
          from="front"
          ground={REAGENT_COLORS.microscopeDark}
          look={VIEW.look}
          rotation={[0, VIEW.yaw, 0]}
          size={VIEW.size}
          span={VIEW.span}
        >
          <OcularReticle
            diameter={HAIR_DIAMETER}
            division={division}
            divisions={RETICLE_DIVISIONS}
          />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[VIEW.at[0], BEZEL_TOP[1] + 0.015, VIEW.at[2]]}
        >
          <InlineMath
            math={fixed(roundedDiameter, "\\ \\mu\\text{m}", figures - 2)}
          />
        </ThreeLabel>
        <ThreeLabel
          anchorX="right"
          anchorY="middle"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[STAND.at[0] - 0.095, STAGE.top + 0.068, 0.04]}
        >
          <InlineMath math={`${power}\\times`} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
