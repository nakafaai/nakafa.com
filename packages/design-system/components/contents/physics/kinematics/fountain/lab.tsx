import type { JetAngle } from "@repo/design-system/components/contents/physics/kinematics/fountain/jet";
import {
  JET_GRAVITY,
  JetAngleSchema,
  jetDrop,
  jetShape,
} from "@repo/design-system/components/contents/physics/kinematics/fountain/jet";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  LawnPeg,
  SwivelJet,
  WaterStream,
} from "@repo/design-system/components/three/apparatus/fountain";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

/** How far in front of the stream the row of metre pegs stands, in metres. */
const PEG_ROW = 0.5;

interface HoseJetProjectileLabProps {
  /** The nozzle angle the card starts at, in degrees. */
  angle?: JetAngle;
  description: NonNullable<ReactNode>;
  labels: {
    chooseAngle: string;
    flight: ReactNode;
    range: ReactNode;
    top: ReactNode;
    viewLabel: string;
  };
  /** The speed the water leaves the nozzle at, in m/s. */
  speed: number;
  title: NonNullable<ReactNode>;
}

/**
 * A garden hose held at the ground and tilted to six angles. Every drop
 * follows the same parabola, so the stream is the path itself. The range
 * is greatest at 45 degrees, angles that add up to 90 degrees land at the
 * same spot, and the vertical jet climbs highest but lands at the nozzle.
 */
export function HoseJetProjectileLab({
  angle: initialAngle = 45,
  description,
  labels,
  speed,
  title,
}: HoseJetProjectileLabProps) {
  const [angle, setAngle] = useState<JetAngle>(initialAngle);
  const quantity = useQuantity();
  const shape = jetShape(speed, angle);
  const isAngle = Schema.is(JetAngleSchema);
  const farthest = (speed * speed) / JET_GRAVITY;
  const highest = farthest / 2;

  return (
    <VisualCard
      onReset={() => {
        setAngle(initialAngle);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseAngle}
          gridColumns="6"
          onValueChange={(value) => {
            const next = Number(value);
            if (isAngle(next)) {
              setAngle(next);
            }
          }}
          type="single"
          value={String(angle)}
          variant="outline"
        >
          {Arr.map(JetAngleSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={String(option)}>
              <InlineMath math={`${option}^\\circ`} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="grass"
          reach={farthest * 0.8}
          setting="field"
        >
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[
                farthest * 0.48,
                highest * 0.52,
                farthest * 1.04 + 1.5,
              ]}
              cameraTarget={[farthest * 0.48, highest * 0.44, 0]}
              fov={36}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.04}
            />
            <LawnScene angle={angle} speed={speed} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.range}
            value={<InlineMath math={quantity(shape.range, "\\text{ m}", 2)} />}
          />
          <VisualFactTabular
            label={labels.top}
            value={<InlineMath math={quantity(shape.top, "\\text{ m}", 2)} />}
          />
          <VisualFactTabular
            label={labels.flight}
            value={
              <InlineMath math={quantity(shape.flight, "\\text{ s}", 2)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The lawn with the swivel jet at the origin throwing its stream along +x:
 * every drop leaves one after another and follows the same parabola, so the
 * stream holds still while each drop in it moves. A row of pegs marks every
 * metre, a dashed arc marks the stream at 45 degrees, the farthest one, and
 * the stream's own range and top height are measured beside it.
 */
function LawnScene({
  angle,
  speed,
}: {
  readonly angle: JetAngle;
  readonly speed: number;
}) {
  const quantity = useQuantity();
  const { flight, range, top } = jetShape(speed, angle);
  const farthest = (speed * speed) / JET_GRAVITY;
  const highest = farthest / 2;
  const tilt = (angle * Math.PI) / 180;
  const pegStride = farthest > 4 ? 2 : 1;

  const bounds = useMemo(
    () => ({
      x: { max: farthest + 0.55, min: -0.45 },
      y: { max: highest + 0.55, min: 0 },
      z: { max: PEG_ROW + 0.85, min: -0.35 },
    }),
    [farthest, highest]
  );

  const arc = useMemo(() => {
    const longest = jetShape(speed, 45).flight;
    return Arr.map(Arr.range(0, 40), (step) => {
      const at = jetDrop(speed, 45, (longest * step) / 40);
      return [at.x, at.y, 0] as const;
    });
  }, [speed]);

  const reach = useMemo(
    () =>
      [
        [0, 0.016, PEG_ROW - 0.18],
        [range, 0.016, PEG_ROW - 0.18],
      ] as const,
    [range]
  );

  const rise = useMemo(
    () =>
      [
        [range / 2, 0, 0],
        [range / 2, top, 0],
      ] as const,
    [range, top]
  );

  return (
    <CameraBounds bounds={bounds}>
      <SwivelJet tilt={tilt} />
      <WaterStream
        flight={flight}
        gravity={JET_GRAVITY}
        range={range}
        speed={speed}
        tilt={tilt}
      />
      <GuideLine
        color={getColor("WHITE")}
        dashed
        dashSize={0.12}
        gapSize={0.1}
        lineWidth={1.5}
        opacity={0.65}
        points={arc}
      />
      {Arr.map(Arr.range(1, Math.ceil(farthest)), (metre) => (
        <group key={metre} position={[metre, 0, PEG_ROW]}>
          <LawnPeg />
          {metre % pegStride === 0 ? (
            <ThreeLabel
              anchorY="bottom"
              color={getColor("WHITE")}
              fontSize="compact"
              outlineColor={getColor("SLATE", 800)}
              outlineWidth={0.12}
              position={[0, 0.34, 0]}
            >
              <InlineMath math={quantity(metre, "\\text{ m}", 0)} />
            </ThreeLabel>
          ) : null}
        </group>
      ))}
      {range >= 0.1 ? (
        <>
          <GuideLine color={PLOT_COLORS.teal} lineWidth={3} points={reach} />
          <ThreeLabel
            anchorY="top"
            color={PLOT_COLORS.teal}
            fontSize="compact"
            position={[range / 2, 0.02, PEG_ROW + 0.65]}
          >
            <InlineMath math={quantity(range, "\\text{ m}", 2)} />
          </ThreeLabel>
        </>
      ) : null}
      <GuideLine
        color={PLOT_COLORS.violet}
        dashed
        dashSize={0.08}
        gapSize={0.06}
        lineWidth={2}
        points={rise}
      />
      <ThreeLabel
        anchorY="bottom"
        color={PLOT_COLORS.violet}
        fontSize="compact"
        position={[range / 2, Math.max(top + 0.36, 0.88), 0]}
      >
        <InlineMath math={quantity(top, "\\text{ m}", 2)} />
      </ThreeLabel>
    </CameraBounds>
  );
}
