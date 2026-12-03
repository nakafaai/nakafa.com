import { useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import type { CopperToolSchema } from "@repo/design-system/components/contents/physics/measurement/sum/rods";
import {
  COPPER_LENGTH,
  IRON_LENGTH,
  joinedRods,
} from "@repo/design-system/components/contents/physics/measurement/sum/rods";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import {
  Band,
  Sheath,
} from "@repo/design-system/components/three/instrument/region";
import { Rule } from "@repo/design-system/components/three/instrument/rule";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

/** The instrument the copper rod was read with. */
type Tool = typeof CopperToolSchema.Type;

/** How far the rule's scale runs, in centimetres. */
const SCALE = 15;

/** The radius of both rods and the chamfer on their ends, in scene units. */
const ROD = { chamfer: 0.5 * MILLIMETRE, radius: 4 * MILLIMETRE } as const;

/** How far behind the rule's graduated edge the rods' axis lies, in scene units. */
const BEHIND = ROD.radius + 0.6 * MILLIMETRE;

/** Where the zero mark of the rule lies on the bench, so the scale is centred, in scene units. */
const ZERO = (-SCALE * 10 * MILLIMETRE) / 2;

/**
 * The close view hovering above the joined end, tilted to face the camera
 * squarely: looking straight down from above so the brushed stainless steel
 * rule and copper rod reflect the same overhead lab light as on the bench.
 */
const VIEW = {
  aspect: 1.08,
  at: [0.38, 0.46, -0.24] as const,
  look: [1.26, 0.004, 0.034] as const,
  size: 0.62,
  span: 0.184,
  tilt: -0.46,
} as const;

/** World position of one corner of the close view's bezel (`sx` and `sy` in -1..1). */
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

/** The left and right sightlines tying the 12 cm to 13.5 cm stretch on the bench to the magnifier. */
const SIGHT_LEFT = [
  [ZERO + 117 * MILLIMETRE, 2 * ROD.radius, -BEHIND],
  bezelCorner(-1, -1),
] as const;
const SIGHT_RIGHT = [
  [ZERO + 135 * MILLIMETRE, 0.009, 0],
  bezelCorner(1, -1),
] as const;

/** Where the camera looks, in scene units, balancing the full 0 to 15 cm rule and the magnifier above it. */
const AIM = [0, 0.28, -0.02] as const;

/** The top corner of the magnifier bezel, used to place its reading caption and camera bounds. */
const BEZEL_TOP = bezelCorner(1, 1);

/**
 * What the camera frames at every width, in scene units: the entire steel rule
 * from 0 to 15 cm, both rods resting along its graduated edge, their labels in
 * front, and the close-up magnifier hovering behind the joined end.
 */
const FRAME = {
  x: { max: ZERO + (SCALE * 10 + 6) * MILLIMETRE, min: ZERO - 6 * MILLIMETRE },
  y: { max: BEZEL_TOP[1] + 0.06, min: 0 },
  z: { max: 0.31, min: BEZEL_TOP[2] - 0.01 },
} as const;

/** The outline of a rod `long` scene units long, turned about its axis, with a chamfer on both ends. */
function rodOutline(long: number) {
  return [
    [0, 0],
    [ROD.radius - ROD.chamfer, 0],
    [ROD.radius, ROD.chamfer],
    [ROD.radius, long - ROD.chamfer],
    [ROD.radius - ROD.chamfer, long],
    [0, long],
  ] as const;
}

/**
 * A drawn rod lying along the rule's edge from `from` centimetres on its
 * scale, `long` centimetres long. Its child is the metal it is drawn from.
 */
function Rod({
  children,
  from,
  long,
}: {
  readonly children: ReactNode;
  readonly from: number;
  readonly long: number;
}) {
  return (
    <mesh
      castShadow
      position={[from * 10 * MILLIMETRE, ROD.radius, -BEHIND]}
      receiveShadow
      rotation={[0, 0, -Math.PI / 2]}
    >
      <Turn profile={rodOutline(long * 10 * MILLIMETRE)} />
      {children}
    </mesh>
  );
}

/**
 * The steel rule, both rods laid end to end from 0 cm, and the flush marks at
 * their joined end: the translucent teal uncertainty band across the rule's
 * tick face and hugging the copper rod end, the thin violet calculator-sum
 * line, and the solid fuchsia reported-sum line on the graduated edge.
 */
function MeasureAssembly({ tool }: { readonly tool: Tool }) {
  const { raw, reported, spread } = joinedRods(tool);
  const reportedWidth = tool === "ruler" ? 0.22 : 0.08;

  return (
    <group>
      <Rule length={SCALE} />
      <Rod from={0} long={IRON_LENGTH}>
        <SurfaceMaterial
          bump={0.35}
          color={INSTRUMENT_COLORS.iron}
          metalness={0.8}
          repeat={[40, 4]}
          roughness={0.46}
          surface="brushed"
        />
      </Rod>
      <Rod from={IRON_LENGTH} long={COPPER_LENGTH}>
        <SurfaceMaterial
          bump={0.3}
          color={INSTRUMENT_COLORS.copper}
          metalness={0.8}
          repeat={[40, 4]}
          roughness={0.32}
          surface="brushed"
        />
      </Rod>
      <group scale={MILLIMETRE}>
        <Band
          at={[raw * 10, 0.96, 3.9]}
          color={PLOT_COLORS.teal}
          size={[spread * 20, 0.08, 7.8]}
        />
        <Band
          at={[raw * 10, 0.08, -4.5]}
          color={PLOT_COLORS.teal}
          size={[spread * 20, 0.12, 9]}
        />
        <Sheath
          at={[raw * 10, 4, -4.6]}
          color={PLOT_COLORS.teal}
          long={spread * 20}
          radius={4.14}
          turn={[0, 0, Math.PI / 2]}
        />
        <Band
          at={[raw * 10, 1.02, 3.9]}
          color={PLOT_COLORS.violet}
          size={[0.045, 0.08, 7.8]}
          solid
        />
        <Band
          at={[raw * 10, 0.58, 0]}
          color={PLOT_COLORS.violet}
          size={[0.045, 0.96, 0.08]}
          solid
        />
        <Band
          at={[raw * 10, 0.14, -4.5]}
          color={PLOT_COLORS.violet}
          size={[0.045, 0.1, 9]}
          solid
        />
        <Band
          at={[reported * 10, 1.08, 2.1]}
          color={PLOT_COLORS.fuchsia}
          size={[reportedWidth, 0.09, 4.2]}
          solid
        />
      </group>
    </group>
  );
}

/**
 * An iron rod and a copper rod laid end to end from 0 along a 15 cm steel
 * rule, paired with a close-up magnifier hovering behind the joined end. The
 * band where the end may really lie, the calculator sum, and the rounded sum
 * lie flush on the rule face and around the copper rod end.
 *
 * @param copperLabel - Localised label for the copper rod
 * @param ironLabel - Localised label for the iron rod
 * @param tool - The instrument the copper rod was read with
 */
export function JoinScene({
  copperLabel,
  ironLabel,
  tool,
}: {
  readonly copperLabel: ReactNode;
  readonly ironLabel: ReactNode;
  readonly tool: Tool;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const fixed = useFixed();
  const { decimals, reported } = joinedRods(tool);
  const previousTool = useRef(tool);

  useEffect(() => {
    if (previousTool.current !== tool) {
      previousTool.current = tool;
      invalidate();
    }
  }, [invalidate, tool]);

  return (
    <group>
      <CameraControls
        cameraPosition={[AIM[0], AIM[1] + 0.74, AIM[2] + 1.48]}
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
          <Sweep path={SIGHT_LEFT} radius={0.0018} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={SIGHT_RIGHT} radius={0.0018} />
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
          look={VIEW.look}
          rotation={[VIEW.tilt, 0, 0]}
          size={VIEW.size}
          span={VIEW.span}
        >
          <MeasureAssembly tool={tool} />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[VIEW.at[0], BEZEL_TOP[1] + 0.02, BEZEL_TOP[2]]}
        >
          <InlineMath math={fixed(reported, "\\text{ cm}", decimals)} />
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[ZERO + (IRON_LENGTH / 2) * 10 * MILLIMETRE, 0.01, 0.285]}
        >
          {ironLabel}
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[
            ZERO + (IRON_LENGTH + COPPER_LENGTH / 2) * 10 * MILLIMETRE,
            0.01,
            0.285,
          ]}
        >
          {copperLabel}
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
