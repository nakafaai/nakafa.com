import {
  CrosswindSchema,
  groundVelocity,
} from "@repo/design-system/components/contents/physics/vector/aircraft/drift";
import { CrosswindScene } from "@repo/design-system/components/contents/physics/vector/aircraft/scene";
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
import { Suspense, useMemo, useState } from "react";

interface AircraftCrosswindLabProps {
  /** The airspeed of the plane, in km/h. */
  airspeed: number;
  description: NonNullable<ReactNode>;
  /** The heading the plane starts on, as a bearing in degrees. */
  heading?: number;
  labels: {
    between: ReactNode;
    drift: ReactNode;
    groundSpeed: ReactNode;
    heading: ReactNode;
    headingName: string;
    track: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
  /** The bearing the wind blows toward, in degrees. */
  toward: number;
  /** The wind speed, in km/h. */
  wind: number;
}

/**
 * An airliner over farmland in a crosswind, seen from the air. The learner
 * turns its heading: the nose points one way, but the plane moves over the
 * ground along the sum of its air velocity and the wind, so it crabs along
 * a track that differs from its heading by the drift angle.
 */
export function AircraftCrosswindLab({
  airspeed,
  description,
  heading: initial = 0,
  labels,
  title,
  toward,
  wind,
}: AircraftCrosswindLabProps) {
  const [heading, setHeading] = useState(initial);
  const quantity = useQuantity();
  const flight = useMemo(
    () => Schema.decodeSync(CrosswindSchema)({ airspeed, toward, wind }),
    [airspeed, toward, wind]
  );
  const ground = groundVelocity(flight, heading);

  return (
    <VisualCard
      onReset={() => {
        setHeading(initial);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <VisualSlider
          heading={labels.heading}
          label={labels.headingName}
          max={359}
          min={0}
          onValueChange={setHeading}
          readout={<InlineMath math={quantity(heading, "^\\circ", 0)} />}
          step={1}
          value={heading}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={260} setting="sky">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0, 260, 150]}
              cameraTarget={[0, 0, 0]}
              fov={30}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.3}
            />
            <CrosswindScene flight={flight} heading={heading} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.groundSpeed}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath math={quantity(ground.speed, "\\text{ km/h}", 0)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.track}
            value={<InlineMath math={quantity(ground.track, "^\\circ", 1)} />}
          />
          <VisualFactTabular
            label={labels.drift}
            value={<InlineMath math={quantity(ground.drift, "^\\circ", 1)} />}
          />
          <VisualFactTabular
            label={labels.between}
            value={<InlineMath math={quantity(ground.between, "^\\circ", 0)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
