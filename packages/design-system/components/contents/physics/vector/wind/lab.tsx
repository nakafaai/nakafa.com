import {
  BreezeSchema,
  breezeParts,
} from "@repo/design-system/components/contents/physics/vector/wind/breeze";
import {
  MAX_SPEED,
  WindScene,
} from "@repo/design-system/components/contents/physics/vector/wind/scene";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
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
import { VisualSlider } from "@repo/design-system/components/visual/slider";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface WindMapVectorLabProps {
  /** The angle the wind starts blowing toward, in degrees counterclockwise from east. */
  angle: number;
  description: NonNullable<ReactNode>;
  labels: {
    angle: ReactNode;
    angleName: string;
    east: ReactNode;
    north: ReactNode;
    speed: ReactNode;
    speedName: string;
    viewLabel: string;
  };
  /** The wind speed it starts with, in m/s. */
  speed: number;
  title: NonNullable<ReactNode>;
}

/**
 * A steady sea wind measured by nine weather buoys moored among islets. The
 * learner sets its speed and the direction it blows toward: the same arrow
 * stands over every buoy, and the middle one splits it into an east and a
 * north component whose signs follow the quadrant.
 */
export function WindMapVectorLab({
  angle: startAngle,
  description,
  labels,
  speed: startSpeed,
  title,
}: WindMapVectorLabProps) {
  const quantity = useQuantity();
  const [angle, setAngle] = useState(startAngle);
  const [speed, setSpeed] = useState(startSpeed);
  const breeze = Schema.decodeSync(BreezeSchema)({ angle, speed });
  const parts = breezeParts(breeze);

  return (
    <VisualCard
      onReset={() => {
        setAngle(startAngle);
        setSpeed(startSpeed);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <VisualSlider
            heading={labels.speed}
            label={labels.speedName}
            max={MAX_SPEED}
            min={0}
            onValueChange={setSpeed}
            readout={<InlineMath math={quantity(speed, "\\text{ m/s}", 0)} />}
            step={1}
            value={speed}
          />
          <VisualSlider
            heading={labels.angle}
            label={labels.angleName}
            max={359}
            min={0}
            onValueChange={setAngle}
            readout={<InlineMath math={quantity(angle, "^\\circ", 0)} />}
            step={1}
            value={angle}
          />
        </div>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={50} setting="sky">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0, 150, 86]}
              cameraTarget={[0, 0, 0]}
              fov={30}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.35}
            />
            <WindScene breeze={breeze} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.east}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath math={quantity(parts.east, "\\text{ m/s}", 2)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.north}
            value={
              <span style={{ color: PLOT_COLORS.pink }}>
                <InlineMath math={quantity(parts.north, "\\text{ m/s}", 2)} />
              </span>
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
