import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import type { MeasureSchema } from "@repo/design-system/components/contents/physics/measure/pendulum/plot";
import {
  GRAPH,
  graphPlace,
  graphSheet,
} from "@repo/design-system/components/contents/physics/measure/pendulum/plot";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Bob } from "@repo/design-system/components/three/instrument/bob";
import { Clipboard } from "@repo/design-system/components/three/instrument/clipboard";
import { Easel } from "@repo/design-system/components/three/instrument/easel";
import { Pendulum } from "@repo/design-system/components/three/instrument/pendulum";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { isNarrowThreeScene } from "@repo/design-system/components/three/scene";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useMemo, useRef } from "react";

/** Where the lengths are measured to. */
type Measure = typeof MeasureSchema.Type;

/** From where the thread leaves the cork to the middle of the bob, in millimetres. */
const LENGTH = 450;

/** How high the middle of the bob hangs over the bench, in millimetres: the stand's clearance. */
const CLEAR = 70;

/** How far the bob swings either side of the vertical, in radians. */
const AMPLITUDE = 0.1;

/** Where the pendulum stands on the bench, in scene units. */
const PENDULUM = [-2.9, 0, -0.9] as const;

/**
 * Where the easel with the graph stands, and how far the graph leans back.
 * A narrow frame stands it nearer the pendulum, so the lab fills a square.
 */
const BOARD = { at: [1.15, 0, 0.7] as const, lean: 0.22, narrow: 0.9 } as const;

/**
 * How far in front of the thread the length's bracket stands, and how far
 * to its left, in scene units: nearer on a narrow frame.
 */
const BRACKET = { front: 0.3, left: 0.95, narrow: 0.6 } as const;

/** The halo round a label written on the graph, in the paper's colour, so it reads the same in either theme. */
const BOARD_LABEL_OUTLINE = 0.008;

/** The clipboard's margins round the sheet, in millimetres: under it and to its side. */
const SHEET_FOOT = 8;

/** The magnifier on the bob: where it stands, how tall it is, and how much it shows, in scene units. */
const LOUPE = { at: [-0.75, 4.4, -0.9] as const, size: 1.7, span: 0.55 };

/** The pivot of the thread, in scene units. */
const PIVOT = [
  PENDULUM[0],
  (LENGTH + CLEAR) * MILLIMETRE,
  PENDULUM[2],
] as const;

/**
 * A simple pendulum on its retort stand, and on an easel in front of it the
 * graph of T² against the measured length. An amber bracket shows the
 * length from the cork down to the top or the middle of the bob, and a
 * magnifier on the bob shows where it ends. The graph bolds the line of the
 * chosen lengths: measured to the top, its line runs parallel to the other
 * and shifted left by the bob's radius, as the magnified box on the sheet
 * shows. While the card plays, the bob swings with the period the graph's
 * gradient gives its length.
 *
 * @param gradient - The gradient of the T² against l line, in s² m⁻¹
 * @param radius - The radius of the bob, in metres
 * @param measure - Where the lengths are measured to
 */
export function PendulumScene({
  gradient,
  measure,
  radius,
}: {
  readonly gradient: number;
  readonly measure: Measure;
  readonly radius: number;
}) {
  const clock = useSimulationClock();
  const angle = useRef(0);
  const period = Math.sqrt(gradient * (LENGTH / 1000));
  const bob = radius * 1000;
  const sheet = useMemo(
    () => graphSheet(gradient, radius, measure),
    [gradient, measure, radius]
  );
  const place = graphPlace(gradient, radius);
  const reach = (measure === "top" ? bob : 0) * MILLIMETRE;
  const end = CLEAR * MILLIMETRE + reach;
  const narrow = isNarrowThreeScene(
    useThree((state) => state.size),
    1.2
  );
  const bracket = PENDULUM[0] - (narrow ? BRACKET.narrow : BRACKET.left);
  const board = [
    narrow ? BOARD.narrow : BOARD.at[0],
    BOARD.at[1],
    BOARD.at[2],
  ] as const;
  const front = PENDULUM[2] + BRACKET.front;
  const middle = SHEET_FOOT + GRAPH.height / 2;
  const [axisX, axisBase] = place(0, 0);
  const [lengthEnd] = place(1, 0);

  useFrame((_, delta) => {
    angle.current =
      AMPLITUDE * Math.sin((2 * Math.PI * clock.advance(delta)) / period);
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0.2, 3.2, 12.4]}
        cameraTarget={[-0.4, 2.6, 0]}
        fov={34}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds
        bounds={{
          x: { max: board[0] + 2.1, min: bracket - 0.4 },
          y: { max: PIVOT[1] + 0.4, min: 0 },
          z: { max: BOARD.at[2] + 0.2, min: PENDULUM[2] - 0.2 },
        }}
      >
        <group position={PENDULUM}>
          <Pendulum bob={bob} length={LENGTH} swing={() => angle.current} />
        </group>
        <GuideLine
          color={PLOT_COLORS.amber}
          lineWidth={3}
          points={[
            [bracket, PIVOT[1], front],
            [bracket, end, front],
          ]}
        />
        <GuideLine
          color={PLOT_COLORS.amber}
          lineWidth={3}
          points={[
            [bracket - 0.12, PIVOT[1], front],
            [PENDULUM[0], PIVOT[1], front],
          ]}
        />
        <GuideLine
          color={PLOT_COLORS.amber}
          lineWidth={3}
          points={[
            [bracket - 0.12, end, front],
            [PENDULUM[0], end, front],
          ]}
        />
        <ThreeLabel
          anchorX="right"
          anchorY="middle"
          color={PLOT_COLORS.amber}
          {...BENCH_LABEL}
          fontSize={0.2}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[bracket - 0.12, (PIVOT[1] + end) / 2, front]}
        >
          <InlineMath math="l" />
        </ThreeLabel>
        <Inset
          at={LOUPE.at}
          ground={LABWARE_COLORS.card}
          look={[PENDULUM[0], CLEAR * MILLIMETRE + 0.05, PENDULUM[2]]}
          size={LOUPE.size}
          span={LOUPE.span}
        >
          <group position={PIVOT}>
            <Bob cord={LENGTH} radius={bob} swing={() => 0}>
              <SurfaceMaterial
                bump={0.2}
                color={INSTRUMENT_COLORS.brass}
                metalness={1}
                repeat={[6, 3]}
                roughness={0.24}
                surface="brushed"
              />
            </Bob>
          </group>
          <GuideLine
            color={PLOT_COLORS.amber}
            lineWidth={4}
            points={[
              [PENDULUM[0] - 0.2, end, PENDULUM[2] + 0.2],
              [PENDULUM[0] + 0.3, end, PENDULUM[2] + 0.2],
            ]}
          />
          <GuideLine
            color={PLOT_COLORS.amber}
            lineWidth={4}
            points={[
              [PENDULUM[0] - 0.2, end, PENDULUM[2] + 0.2],
              [PENDULUM[0] - 0.2, end + 0.6, PENDULUM[2] + 0.2],
            ]}
          />
        </Inset>
        <group position={board}>
          <Easel
            lean={BOARD.lean}
            tall={(GRAPH.height + 30) * 0.75}
            wide={GRAPH.width + 16}
          >
            <Clipboard sheet={sheet} />
            <ThreeLabel
              anchorX="right"
              anchorY="middle"
              color={LABWARE_COLORS.bezel}
              {...BENCH_LABEL}
              fontSize={0.16}
              outlineColor={INSTRUMENT_COLORS.sheet}
              outlineWidth={BOARD_LABEL_OUTLINE}
              position={[
                (axisX - 4) * MILLIMETRE,
                (middle + GRAPH.top - 4) * MILLIMETRE,
                0.02,
              ]}
            >
              <InlineMath math="T^2" />
            </ThreeLabel>
            <ThreeLabel
              anchorX="center"
              anchorY="top"
              color={LABWARE_COLORS.bezel}
              {...BENCH_LABEL}
              fontSize={0.16}
              outlineColor={INSTRUMENT_COLORS.sheet}
              outlineWidth={BOARD_LABEL_OUTLINE}
              position={[
                lengthEnd * MILLIMETRE,
                (middle + axisBase - 4) * MILLIMETRE,
                0.02,
              ]}
            >
              <InlineMath math="l" />
            </ThreeLabel>
          </Easel>
        </group>
      </CameraBounds>
    </group>
  );
}
