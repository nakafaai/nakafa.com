import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  CYLINDER_RADIUS,
  CYLINDER_VOLUME,
  EYE_DISTANCE,
  EYE_RANGE,
  parallaxReading,
  TRUE_VOLUME,
} from "@repo/design-system/components/contents/physics/measurement/parallax/meniscus";
import { useInvalidateOnChange } from "@repo/design-system/components/contents/simulation/clock";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Cylinder } from "@repo/design-system/components/three/apparatus/cylinder";
import {
  SIGHT,
  sightPose,
} from "@repo/design-system/components/three/apparatus/gaze";
import {
  CYLINDER,
  cylinderGlass,
} from "@repo/design-system/components/three/apparatus/graduate";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { LENS } from "@repo/design-system/components/three/apparatus/lens";
import { Plinth } from "@repo/design-system/components/three/apparatus/plinth";
import {
  Sight,
  SightLine,
} from "@repo/design-system/components/three/apparatus/sight";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Band } from "@repo/design-system/components/three/instrument/region";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { REAGENT_COLORS } from "@repo/design-system/lib/material/reagent";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useEffect, useRef } from "react";

/** Metres in one centimetre. */
const CM = 0.01;

/** Borosilicate measuring cylinder geometry matching `meniscus.ts` 1:1. */
const SPEC = {
  capacity: CYLINDER_VOLUME,
  radius: CYLINDER_RADIUS * CM,
} as const;
const GLASS = cylinderGlass(SPEC);

/** Bench riser height lifting the cylinder so low-angle viewing (-8 cm) clears the tabletop. */
const PLINTH_HEIGHT = 0.055;

/** Height of the cylinder's interior glass floor above the bench, in metres. */
const FLOOR_Y = PLINTH_HEIGHT + CYLINDER.base;

/** Horizontal distance from cylinder axis to observer eye, matching `EYE_DISTANCE`. */
const EYE_X = -EYE_DISTANCE * CM;

/** Height of the vertical steel sighting post on the left stand, in metres. */
const POST_HEIGHT = 0.215;

/** Period of one full high-level-low eye sweep when Play is active, in seconds. */
const SWEEP_PERIOD = 7;

/**
 * The close-up magnifier standing beside the cylinder, showing the graduated
 * left wall, the concave water meniscus, the teal true level, and the angled
 * fuchsia line of sight crossing the wall at the apparent reading.
 */
const VIEW = {
  aspect: 1,
  at: [0.155, 0.125, 0] as const,
  size: 0.195,
  span: 0.032,
} as const;

/** World position of one point on the close-up bezel (`sx` and `sy` in -1..1). */
function bezelCorner(sx: -1 | 0 | 1, sy: -1 | 1) {
  const border = VIEW.size * LENS.frame;
  const halfWidth = (VIEW.size * VIEW.aspect) / 2 + border;
  const halfHeight = VIEW.size / 2 + border;
  return [
    VIEW.at[0] + sx * halfWidth,
    VIEW.at[1] + sy * halfHeight,
    VIEW.at[2],
  ] as const;
}

const BEZEL_TOP_LEFT = bezelCorner(-1, 1);
const BEZEL_BOTTOM_LEFT = bezelCorner(-1, -1);
const BEZEL_TOP = bezelCorner(0, 1);

/** Aim point balancing the eye stand, the measuring cylinder, and the meniscus magnifier. */
const AIM = [-0.045, 0.128, 0] as const;

/** Content bounds covering the eye stand, cylinder, plinth, magnifier, and labels. */
const FRAME = {
  x: {
    max: VIEW.at[0] + VIEW.size / 2 + 0.02,
    min: EYE_X - SIGHT.armReach - 0.032,
  },
  y: {
    max: Math.max(PLINTH_HEIGHT + GLASS.height, BEZEL_TOP[1]) + 0.04,
    min: 0,
  },
  z: { max: 0.055, min: -0.055 },
} as const;

/**
 * The measuring cylinder on its riser plinth with flush teaching markers:
 * the teal horizontal reference line kissing the bottom of the concave
 * meniscus at true `level`, and the fuchsia reading tick on the graduated
 * wall where the eye's line of sight crosses at `seen`.
 */
function CylinderAssembly({
  levelY,
  seenY,
}: {
  readonly levelY: number;
  readonly seenY: number;
}) {
  const outer = GLASS.outer;

  return (
    <group>
      <Plinth height={PLINTH_HEIGHT} side={0.09} />
      <group position={[0, PLINTH_HEIGHT, 0]}>
        <Cylinder
          capacity={SPEC.capacity}
          holds={{
            color: REAGENT_COLORS.copperSulfate,
            strength: 42,
            volume: TRUE_VOLUME,
          }}
          radius={SPEC.radius}
          scaleAngle={-Math.PI / 4}
        />
      </group>
      <Band
        at={[-(outer + 0.004) / 2, levelY, 0.002]}
        color={PLOT_COLORS.teal}
        size={[outer + 0.004, 0.0007, 0.0007]}
        solid
      />
      <Band
        at={[-outer - 0.0022, seenY, 0.0024]}
        color={PLOT_COLORS.fuchsia}
        size={[0.006, 0.001, 0.001]}
        solid
      />
    </group>
  );
}

/**
 * An eye mounted on a grounded vertical sighting stand reading 42.0 mL of
 * water in a 100 mL borosilicate measuring cylinder, paired with a front-on
 * close-up magnifier on the meniscus and front wall ticks. Moving the eye
 * above or below the meniscus tilts the sightline across the wall scale,
 * producing systematic parallax error.
 *
 * @param eyeLabel - Localised label for the observer eye stand
 * @param initialOffset - Default eye offset restored on Stop, in centimetres
 * @param offset - Current eye offset above (+) or below (-) the meniscus, in centimetres
 * @param onOffset - Updates the lab's controlled offset during Play or Stop
 */
export function ParallaxScene({
  eyeLabel,
  initialOffset,
  offset,
  onOffset,
}: {
  readonly eyeLabel: string;
  readonly initialOffset: number;
  readonly offset: number;
  readonly onOffset: (next: number) => void;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const invalidate = useThree((state) => state.invalidate);
  const fixed = useFixed();
  const phaseRef = useRef(0);
  const playingRef = useRef(false);
  const sentOffsetRef = useRef(offset);

  const { level, reading, seen } = parallaxReading(offset);
  const levelY = FLOOR_Y + level * CM;
  const seenY = FLOOR_Y + seen * CM;
  const eyeY = levelY + offset * CM;
  const pose = sightPose({
    eyeX: EYE_X,
    eyeY,
    targetX: 0,
    targetY: levelY,
  });

  // Start point for the close-up sightline just outside the left edge of the inset frame.
  const insetRayX = -(GLASS.outer + 0.015);
  const insetRayY = levelY + (offset * CM * -insetRayX) / (EYE_DISTANCE * CM);

  useEffect(() => {
    sentOffsetRef.current = offset;
  }, [offset]);

  useInvalidateOnChange(offset);

  useVisualStop(() => {
    phaseRef.current = 0;
    playingRef.current = false;
    sentOffsetRef.current = initialOffset;
    onOffset(initialOffset);
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      playingRef.current = false;
      return;
    }
    if (!playingRef.current) {
      playingRef.current = true;
      const ratio = Math.min(1, Math.max(-1, offset / EYE_RANGE));
      phaseRef.current = Math.asin(ratio);
    }
    phaseRef.current += (simulationStep(delta) * Math.PI * 2) / SWEEP_PERIOD;
    const raw = Math.sin(phaseRef.current) * EYE_RANGE;
    const quantized = Math.round(raw * 2) / 2;
    if (quantized !== sentOffsetRef.current) {
      sentOffsetRef.current = quantized;
      onOffset(quantized);
    }
  });

  const topLead = [
    [GLASS.outer + 0.002, levelY + VIEW.span / 2, 0],
    BEZEL_TOP_LEFT,
  ] as const;
  const bottomLead = [
    [GLASS.outer + 0.002, levelY - VIEW.span / 2, 0],
    BEZEL_BOTTOM_LEFT,
  ] as const;

  return (
    <group>
      <CameraControls
        cameraPosition={[AIM[0], AIM[1] + 0.08, AIM[2] + 0.72]}
        cameraTarget={[AIM[0], AIM[1], AIM[2]]}
        fov={32}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <CylinderAssembly levelY={levelY} seenY={seenY} />
        <Sight
          eyeX={EYE_X}
          eyeY={eyeY}
          postHeight={POST_HEIGHT}
          targetX={0}
          targetY={levelY}
        />
        <SightLine
          color={PLOT_COLORS.fuchsia}
          dash={0.009}
          from={pose.pupil}
          gap={0.006}
          radius={0.0011}
          to={[0, levelY, 0]}
        />
        <mesh>
          <Sweep path={topLead} radius={0.0007} />
          <SurfaceMaterial
            bump={0.1}
            color={INSTRUMENT_COLORS.toolSteel}
            metalness={0.6}
            roughness={0.5}
            surface="brushed"
          />
        </mesh>
        <mesh>
          <Sweep path={bottomLead} radius={0.0007} />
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
          ground={LABWARE_COLORS.card}
          look={[-0.006, levelY, 0]}
          size={VIEW.size}
          span={VIEW.span}
        >
          <CylinderAssembly levelY={levelY} seenY={seenY} />
          <SightLine
            color={PLOT_COLORS.fuchsia}
            dash={0.0022}
            from={[insetRayX, insetRayY, 0.0026]}
            gap={0.0014}
            radius={0.000_36}
            to={[0, levelY, 0.0026]}
          />
        </Inset>
        <ThreeLabel
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[VIEW.at[0], BEZEL_TOP[1] + 0.01, VIEW.at[2]]}
        >
          <InlineMath math={fixed(reading, "\\text{ mL}", 1)} />
        </ThreeLabel>
        <ThreeLabel
          anchorX="left"
          anchorY="bottom"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[
            pose.postX - 0.016,
            SIGHT.baseHeight + POST_HEIGHT + 0.014,
            0,
          ]}
        >
          {eyeLabel}
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
