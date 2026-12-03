import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import type { ReferenceSchema } from "@repo/design-system/components/contents/physics/measurement/reference/pencils";
import {
  DESK_LENGTH,
  REFERENCES,
  referenceCount,
} from "@repo/design-system/components/contents/physics/measurement/reference/pencils";
import { useInvalidateOnChange } from "@repo/design-system/components/contents/simulation/clock";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Desk } from "@repo/design-system/components/three/apparatus/desk";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Extent } from "@repo/design-system/components/three/instrument/extent";
import { Pencil } from "@repo/design-system/components/three/instrument/pencil";
import { Band } from "@repo/design-system/components/three/instrument/region";
import { Stick } from "@repo/design-system/components/three/instrument/stick";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useRef, useState } from "react";

/** Which friend's pencil or the shared metre rule is measuring the desk. */
type Reference = typeof ReferenceSchema.Type;

/** Lacquer paint colour for each friend's pencil. */
const PAINT = {
  long: INSTRUMENT_COLORS.pencilBlue,
  medium: INSTRUMENT_COLORS.pencilYellow,
  short: INSTRUMENT_COLORS.pencilGreen,
} as const;

/** Desk depth and height above the laboratory floor, in metres. */
const DESK_SIZE = { depth: 0.56, height: 0.72 } as const;

/** Left and right edges of the 1.20 m desk along x, in metres. */
const LEFT = -DESK_LENGTH / 2;
const RIGHT = DESK_LENGTH / 2;

/** Forward line along the oak desk where references are laid end to end, in metres. */
const TRACK_Z = 0.1;

/** Seconds to lay each reference when playing, and hold time on the complete count. */
const STEP_SECONDS = 0.52;
const HOLD_SECONDS = 1.6;

/**
 * The top-down close-up magnifier hovering behind the desk, tilted toward the
 * camera so one pencil's hexagonal lacquer, ferrule and point, or the metre
 * rule's brass end and centimetre marks, read clearly at one constant scale.
 */
const VIEW = {
  aspect: 1.72,
  at: [0, 0.37, -0.22] as const,
  size: 0.36,
  span: 0.135,
  tilt: -0.44,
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

/** Top bezel corner, used for the reference-length caption and camera bounds. */
const BEZEL_TOP = bezelCorner(1, 1);

/** Aim point balancing the full 1.20 m desk top and the close-up magnifier above it. */
const AIM = [0, 0.19, -0.02] as const;

/** Content bounds covering the oak tabletop, references, extent bracket, magnifier and captions. */
const FRAME = {
  x: { max: RIGHT + 0.06, min: LEFT - 0.06 },
  y: { max: BEZEL_TOP[1] + 0.07, min: -0.05 },
  z: { max: 0.4, min: BEZEL_TOP[2] - 0.02 },
} as const;

/** One physical reference laid along the oak desk from `x = from`. */
function PlacedReference({
  from,
  reference,
}: {
  readonly from: number;
  readonly reference: Reference;
}) {
  return (
    <group position={[from, 0, TRACK_Z]}>
      {reference === "rule" ? (
        <Stick length={REFERENCES.rule} />
      ) : (
        <Pencil color={PAINT[reference]} length={REFERENCES[reference]} />
      )}
    </group>
  );
}

/**
 * The oak desk carrying `shown` laid references end-to-end from its left edge,
 * white chalk marks at the end of every whole reference, and a glowing fuchsia
 * band highlighting any leftover stretch when the desk does not divide evenly.
 */
function DeskAssembly({
  reference,
  shown,
}: {
  readonly reference: Reference;
  readonly shown: number;
}) {
  const { count, whole } = referenceCount(reference);
  const span = REFERENCES[reference];
  const visible = Math.min(Math.max(shown, 1), whole);
  const leftover = DESK_LENGTH - whole * span;

  const starts = Arr.makeBy(visible, (step) => LEFT + step * span);

  return (
    <group>
      <Desk
        depth={DESK_SIZE.depth}
        height={DESK_SIZE.height}
        width={DESK_LENGTH}
      />
      {Arr.map(starts, (from) => (
        <PlacedReference
          from={from}
          key={`${reference}-${from}`}
          reference={reference}
        />
      ))}
      {Arr.map(starts, (from) => {
        const markX = from + span;
        return (
          <Band
            at={[markX, 0.0005, TRACK_Z]}
            color={LABWARE_COLORS.card}
            key={`mark-${reference}-${markX}`}
            size={[0.0038, 0.0008, 0.056]}
            solid
          />
        );
      })}
      {visible >= whole && count > whole ? (
        <Band
          at={[LEFT + whole * span + leftover / 2, 0.0012, TRACK_Z]}
          color={PLOT_COLORS.fuchsia}
          size={[leftover, 0.002, 0.036]}
        />
      ) : null}
    </group>
  );
}

/**
 * A 1.20 m solid-oak desk measured end-to-end with three friends' pencils or
 * a standard hardwood metre rule, paired with a constant-scale close-up
 * magnifier behind the desk so the physical length difference between
 * references reads immediately. Pressing Play lays references down one by one.
 *
 * @param reference - Selected measuring reference
 */
export function ReferenceScene({
  reference,
}: {
  readonly reference: Reference;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const invalidate = useThree((state) => state.invalidate);
  const fixed = useFixed();
  const { whole } = referenceCount(reference);
  const span = REFERENCES[reference];
  const [playStep, setPlayStep] = useState<{
    readonly reference: Reference;
    readonly step: number;
  } | null>(null);
  const timeRef = useRef(0);
  const activeRef = useRef<{
    readonly playing: boolean;
    readonly reference: Reference;
  }>({ playing: false, reference });
  const shown =
    playing && playStep?.reference === reference ? playStep.step : whole;

  useInvalidateOnChange(reference);
  useInvalidateOnChange(shown);

  useVisualStop(() => {
    timeRef.current = 0;
    activeRef.current = { playing: false, reference };
    setPlayStep(null);
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      activeRef.current = { playing: false, reference };
      return;
    }
    if (
      !(activeRef.current.playing && activeRef.current.reference === reference)
    ) {
      activeRef.current = { playing: true, reference };
      timeRef.current = 0;
    }
    const cycle = whole * STEP_SECONDS + HOLD_SECONDS;
    timeRef.current = (timeRef.current + simulationStep(delta)) % cycle;
    const next = Math.min(
      whole,
      Math.floor(timeRef.current / STEP_SECONDS) + 1
    );
    if (playStep?.reference !== reference || playStep.step !== next) {
      setPlayStep({ reference, step: next });
    }
  });

  const closeWidth = Math.min(span, 0.22);
  const lookX = LEFT + closeWidth / 2;
  const sightLeft = [
    [LEFT, 0.008, TRACK_Z - 0.018],
    bezelCorner(-1, -1),
  ] as const;
  const sightRight = [
    [LEFT + closeWidth, 0.008, TRACK_Z - 0.018],
    bezelCorner(1, -1),
  ] as const;
  const unitMath =
    reference === "rule"
      ? fixed(1, "\\text{ m}", 0)
      : fixed(span * 100, "\\text{ cm}", 0);

  return (
    <group>
      <CameraControls
        cameraPosition={[AIM[0], AIM[1] + 0.62, AIM[2] + 1.24]}
        cameraTarget={[AIM[0], AIM[1], AIM[2]]}
        fov={34}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <DeskAssembly reference={reference} shown={shown} />
        <Extent
          color={PLOT_COLORS.teal}
          from={[LEFT, 0.006, 0.31]}
          to={[RIGHT, 0.006, 0.31]}
          weight={0.0045}
        />
        <mesh>
          <Sweep path={sightLeft} radius={0.0018} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={sightRight} radius={0.0018} />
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
          look={[lookX, 0.004, TRACK_Z]}
          rotation={[VIEW.tilt, 0, 0]}
          size={VIEW.size}
          span={VIEW.span}
        >
          <DeskAssembly reference={reference} shown={1} />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[VIEW.at[0], BEZEL_TOP[1] + 0.02, BEZEL_TOP[2]]}
        >
          <InlineMath math={unitMath} />
        </ThreeLabel>
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[0, 0.006, 0.355]}
        >
          <InlineMath math={fixed(DESK_LENGTH, "\\text{ m}", 2)} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
