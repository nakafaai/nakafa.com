import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  SHEET_THICKNESS,
  StackSchema,
  stackReading,
} from "@repo/design-system/components/contents/physics/measurement/paper/stack";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { PaperReam } from "@repo/design-system/components/three/instrument/ream";
import { Band } from "@repo/design-system/components/three/instrument/region";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import {
  REAM_SIZE,
  reamHeight,
  reamInsetHeight,
} from "@repo/design-system/components/three/instrument/sheets";
import {
  BenchDatum,
  HeightSquare,
} from "@repo/design-system/components/three/instrument/square";
import { SQUARE } from "@repo/design-system/components/three/instrument/upright";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { useEffect, useRef } from "react";

/** Selected paper sheet count option. */
type Stack = typeof StackSchema.Type;

/** Highest millimetre graduation on the vertical steel height rule. */
const RULE_LENGTH_MM = 130;

/** Front alignment plane shared by the paper stack's cut edge and the steel rule face, in scene units. */
const FRONT_Z = (REAM_SIZE.deep / 2) * MILLIMETRE;

/** Vertical span framed inside the close-up magnifier, in millimetres. */
const INSET_SPAN_MM = 9.4;

/** Seconds each sheet count holds while the card plays automatically. */
const STACK_HOLD = 2.4;

/** Framed close-up magnifier hovering neatly to the right of the vertical steel rule. */
const VIEW = {
  aspect: 1.26,
  at: [0.88, 0.68, 0.22] as const,
  size: 0.84,
  span: INSET_SPAN_MM * MILLIMETRE,
  yaw: -0.14,
} as const;

/** World coordinate of one corner of the close-up bezel (`sx`, `sy` in -1..1). */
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

/** Top-right and bottom-left bezel corners for sightlines, caption placement, and camera framing. */
const BEZEL_TOP_LEFT = bezelCorner(-1, 1);
const BEZEL_BOTTOM_LEFT = bezelCorner(-1, -1);
const BEZEL_TOP_RIGHT = bezelCorner(1, 1);

/** Subject envelope framed by `CameraControls` at every viewport width. */
const FRAME = {
  x: {
    max: BEZEL_TOP_RIGHT[0] + 0.05,
    min: -REAM_SIZE.wide * MILLIMETRE - 0.06,
  },
  y: {
    max: Math.max((RULE_LENGTH_MM + 8) * MILLIMETRE, BEZEL_TOP_RIGHT[1] + 0.14),
    min: 0,
  },
  z: { max: FRONT_Z + 0.18, min: -FRONT_Z - 0.04 },
} as const;

/**
 * The paper stack standing flush beside the vertical steel height rule, with
 * the translucent teal +/-0.5 mm millimetre-resolution band and the solid
 * fuchsia reading index line across the junction.
 */
function StackAssembly({
  readingMm,
  sheets,
}: {
  readonly readingMm: number;
  readonly sheets: number;
}) {
  return (
    <group>
      <group position={[-0.4 * MILLIMETRE, 0, 0]}>
        <PaperReam sheets={sheets} sheetThickness={SHEET_THICKNESS} />
      </group>
      <group position={[0, 0, FRONT_Z]}>
        <HeightSquare length={RULE_LENGTH_MM} />
      </group>
      <group position={[0, 0, FRONT_Z]} scale={MILLIMETRE}>
        <Band
          at={[2.7, readingMm, 0.05]}
          color={PLOT_COLORS.teal}
          size={[5.4, 1, 0.14]}
        />
        <Band
          at={[1.2, readingMm, 0.12]}
          color={PLOT_COLORS.fuchsia}
          size={[10.4, 0.24, 0.2]}
          solid
        />
      </group>
    </group>
  );
}

/**
 * A benchtop stack of paper sheets standing beside a zero-datum vertical steel
 * height rule, paired with a close-up magnifier framed on the top sheet edge
 * against the steel millimetre graduations.
 *
 * @param onStack - Advances the active sheet count while the card plays
 * @param stack - Active sheet count (`10`, `100`, `500`, or `1000`)
 */
export function StackScene({
  onStack,
  stack,
}: {
  readonly onStack: (next: Stack) => void;
  readonly stack: Stack;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const playing = useVisualScene((card) => card.playing, false);
  const fixed = useFixed();
  const held = useRef(0);
  const previousStack = useRef(stack);
  const reading = stackReading(stack);
  const actualMm = reamHeight(reading.sheets, SHEET_THICKNESS);
  const lookMm = reamInsetHeight(actualMm, INSET_SPAN_MM);
  const topY = actualMm * MILLIMETRE;

  useEffect(() => {
    if (previousStack.current !== stack) {
      previousStack.current = stack;
      held.current = 0;
      invalidate();
    }
  }, [invalidate, stack]);

  useVisualStop(() => {
    held.current = 0;
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    held.current += Math.min(delta, 0.1);
    if (held.current >= STACK_HOLD) {
      held.current = 0;
      const order = StackSchema.literals;
      const currentIndex = Option.getOrElse(
        Arr.findFirstIndex(order, (item) => item === stack),
        () => 0
      );
      const next = order[(currentIndex + 1) % order.length] ?? "500";
      onStack(next);
    }
  });

  const bladeRight = SQUARE.bladeWidth * MILLIMETRE;
  const sightTop = [
    [
      bladeRight,
      Math.min(topY + 0.032, (RULE_LENGTH_MM + 4) * MILLIMETRE),
      FRONT_Z,
    ],
    BEZEL_TOP_LEFT,
  ] as const;
  const sightBottom = [
    [bladeRight, Math.max(topY - 0.032, 0.004), FRONT_Z],
    BEZEL_BOTTOM_LEFT,
  ] as const;

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.24, 0.9, 2.38]}
        cameraTarget={[0.22, 0.62, 0.14]}
        fov={34}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <StackAssembly readingMm={reading.height} sheets={reading.sheets} />
        <mesh>
          <Sweep path={sightTop} radius={0.0026} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={sightBottom} radius={0.0026} />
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
          ground={LABWARE_COLORS.castIron}
          look={[4.0 * MILLIMETRE, lookMm * MILLIMETRE, FRONT_Z]}
          rotation={[0, VIEW.yaw, 0]}
          size={VIEW.size}
          span={VIEW.span}
        >
          <BenchDatum />
          <StackAssembly readingMm={reading.height} sheets={reading.sheets} />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[VIEW.at[0], BEZEL_TOP_RIGHT[1] + 0.04, VIEW.at[2]]}
        >
          <InlineMath math={fixed(reading.height, "\\text{ mm}", 0)} />
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[(-REAM_SIZE.wide / 2) * MILLIMETRE, 0.015, FRONT_Z + 0.11]}
        >
          <InlineMath math={`N=${reading.sheets}`} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
