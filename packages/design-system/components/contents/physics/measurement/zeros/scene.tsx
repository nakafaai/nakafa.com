import { useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import type { RodToolSchema } from "@repo/design-system/components/contents/physics/measurement/zeros/rod";
import {
  ROD_LENGTH,
  ROD_TOOLS,
} from "@repo/design-system/components/contents/physics/measurement/zeros/rod";
import { useInvalidateOnChange } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Caliper } from "@repo/design-system/components/three/instrument/caliper";
import {
  Band,
  Sheath,
} from "@repo/design-system/components/three/instrument/region";
import { Rule } from "@repo/design-system/components/three/instrument/rule";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { Tape } from "@repo/design-system/components/three/instrument/tape";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { useVisualStop } from "@repo/design-system/components/visual/card";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";

/** The instrument reading the steel rod. */
type Tool = typeof RodToolSchema.Type;

/** How far the bench scale runs, in centimetres. */
const SCALE = 34;

/** Where the zero mark stands on the bench so the 0 to 34 cm stretch is centred, in scene units. */
const ZERO = (-SCALE * 10 * MILLIMETRE) / 2;

/** Radius and end chamfer of the cylindrical steel rod, in scene units. */
const ROD = { chamfer: 0.5 * MILLIMETRE, radius: 4.5 * MILLIMETRE } as const;

/** How far behind the graduated edge of the tape or rule the rod's axis lies, in scene units. */
const BEHIND = ROD.radius + 0.6 * MILLIMETRE;

/** How far forward of the caliper beam the rod sits between the outside jaws, in scene units. */
const JAW_Z = 22 * MILLIMETRE;

/**
 * The close-up magnifier hovering behind the 31 cm end of the rod, tilted
 * toward the camera so the tape, brushed steel rule and vernier caliper catch
 * the same overhead laboratory light as on the bench.
 */
const VIEW = {
  aspect: 1.18,
  at: [0.82, 0.92, -0.46] as const,
  size: 1.18,
  tilt: -0.44,
} as const;

/** Magnifier framing per instrument, tuned to expose each scale's true resolution. */
const LENS_VIEW = {
  caliper: { look: [3.19, 0.025, -0.055] as const, span: 0.17 },
  ruler: { look: [3.1, 0.005, 0.055] as const, span: 0.28 },
  tape: { look: [3.1, 0.005, 0.07] as const, span: 0.64 },
} as const;

/** World position of one corner of the close-up bezel (`sx` and `sy` in -1..1). */
function bezelCorner(sx: -1 | 1, sy: -1 | 1) {
  const border = VIEW.size * LENS.frame;
  const halfWidth = (VIEW.size * VIEW.aspect) / 2 + border;
  const halfHeight = VIEW.size / 2 + border;
  const localY = sy * halfHeight;
  return [
    VIEW.at[0] + sx * halfWidth,
    VIEW.at[1] + localY * Math.cos(VIEW.tilt),
    VIEW.at[2] + localY * Math.sin(VIEW.tilt),
  ] as const;
}

/** Top bezel corner, used to place the reading caption and camera framing bounds. */
const BEZEL_TOP = bezelCorner(1, 1);

/** Aim point balancing the full 34 cm instrument and the magnifier above it. */
const AIM = [0.08, 0.56, -0.04] as const;

/** Content bounds covering the full instrument, rod, magnifier, and labels. */
const FRAME = {
  x: {
    max: ZERO + (SCALE * 10 + 48) * MILLIMETRE,
    min: ZERO - 18 * MILLIMETRE,
  },
  y: { max: BEZEL_TOP[1] + 0.12, min: 0 },
  z: { max: 0.54, min: BEZEL_TOP[2] - 0.04 },
} as const;

/** Turned profile of the 31.004 cm steel rod with chamfered ends. */
const ROD_OUTLINE = [
  [0, 0],
  [ROD.radius - ROD.chamfer, 0],
  [ROD.radius, ROD.chamfer],
  [ROD.radius, ROD_LENGTH * 10 * MILLIMETRE - ROD.chamfer],
  [ROD.radius - ROD.chamfer, ROD_LENGTH * 10 * MILLIMETRE],
  [0, ROD_LENGTH * 10 * MILLIMETRE],
] as const;

/** Machined brushed-steel rod resting cleanly on y = 0 from x = 0 to 31.004 cm. */
function SteelRod({ z }: { readonly z: number }) {
  return (
    <mesh
      castShadow
      position={[0, ROD.radius, z]}
      receiveShadow
      rotation={[0, 0, -Math.PI / 2]}
    >
      <Turn profile={ROD_OUTLINE} />
      <SurfaceMaterial
        bump={0.32}
        color={INSTRUMENT_COLORS.iron}
        metalness={0.84}
        repeat={[64, 4]}
        roughness={0.38}
        surface="brushed"
      />
    </mesh>
  );
}

/**
 * The selected measuring tool (yellow whole-cm tape, 1 mm brushed steel rule,
 * or 340 mm vernier caliper) alongside the 31.004 cm steel rod, with flush
 * resolution band and reading line at the 31 cm mark.
 */
function MeasureAssembly({ tool }: { readonly tool: Tool }) {
  const stepMm = ROD_TOOLS[tool] * 10;

  if (tool === "caliper") {
    return (
      <group>
        <Caliper
          divisions={10}
          hold="beam"
          pointed={{
            line: [0, PLOT_COLORS.fuchsia],
            main: [310, PLOT_COLORS.teal],
          }}
          range={SCALE * 10}
          reading={ROD_LENGTH * 10}
        />
        <SteelRod z={JAW_Z} />
      </group>
    );
  }

  const faceY = tool === "tape" ? 0.78 : 0.98;
  const lineWidth = tool === "tape" ? 0.55 : 0.18;

  return (
    <group>
      {tool === "tape" ? <Tape length={SCALE} /> : <Rule length={SCALE} />}
      <SteelRod z={-BEHIND} />
      <group scale={MILLIMETRE}>
        <Band
          at={[310, faceY, 4.4]}
          color={PLOT_COLORS.teal}
          size={[stepMm, 0.08, 8.8]}
        />
        <Band
          at={[310, 0.09, -BEHIND / MILLIMETRE]}
          color={PLOT_COLORS.teal}
          size={[stepMm, 0.12, 9.8]}
        />
        <Sheath
          at={[310, ROD.radius / MILLIMETRE, -BEHIND / MILLIMETRE]}
          color={PLOT_COLORS.teal}
          long={stepMm}
          radius={ROD.radius / MILLIMETRE + 0.16}
          turn={[0, 0, Math.PI / 2]}
        />
        <Band
          at={[310, faceY + 0.06, 4.4]}
          color={PLOT_COLORS.fuchsia}
          size={[lineWidth, 0.09, 8.8]}
          solid
        />
      </group>
    </group>
  );
}

/**
 * One 31.004 cm steel rod measured on an epoxy bench with a yellow tape
 * measure, a brushed steel rule, or a long vernier caliper, paired with a
 * top-down close-up magnifier focused on the 31 cm mark so each added
 * measured zero is physically visible on the scale.
 *
 * @param readingMath - Formatted KaTeX reading in the selected unit
 * @param tool - Measuring instrument shown on the bench
 * @param toolLabel - Localised name of the active measuring instrument
 */
export function ZerosScene({
  readingMath,
  tool,
  toolLabel,
}: {
  readonly readingMath: string;
  readonly tool: Tool;
  readonly toolLabel: ReactNode;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const focus = LENS_VIEW[tool];
  const sightY = tool === "caliper" ? 0.045 : 2 * ROD.radius;
  const sightLeft = [
    [ZERO + 300 * MILLIMETRE, sightY, tool === "caliper" ? -0.04 : -BEHIND],
    bezelCorner(-1, -1),
  ] as const;
  const sightRight = [
    [ZERO + 322 * MILLIMETRE, 0.014, tool === "caliper" ? 0.04 : 0.08],
    bezelCorner(1, -1),
  ] as const;

  useInvalidateOnChange(tool);
  useInvalidateOnChange(readingMath);
  useVisualStop(() => {
    invalidate();
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[AIM[0], AIM[1] + 1.48, AIM[2] + 3.05]}
        cameraTarget={[AIM[0], AIM[1], AIM[2]]}
        fov={34}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <group position={[ZERO, 0, 0]}>
          <MeasureAssembly tool={tool} />
        </group>
        <mesh>
          <Sweep path={sightLeft} radius={0.0036} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={sightRight} radius={0.0036} />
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
          from="top"
          ground={LABWARE_COLORS.castIron}
          look={focus.look}
          rotation={[VIEW.tilt, 0, 0]}
          size={VIEW.size}
          span={focus.span}
        >
          <MeasureAssembly tool={tool} />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          fontSize={0.038}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE * 2.2}
          position={[VIEW.at[0], BEZEL_TOP[1] + 0.04, BEZEL_TOP[2]]}
        >
          <InlineMath math={readingMath} />
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          fontSize={0.036}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE * 2.2}
          position={[0, 0.02, 0.44]}
        >
          {toolLabel}
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
