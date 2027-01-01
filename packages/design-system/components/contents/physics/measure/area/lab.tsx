import { driveDuration } from "@repo/design-system/components/contents/physics/measure/area/drive";
import { AreaPlot } from "@repo/design-system/components/contents/physics/measure/area/plot";
import { DriveScene } from "@repo/design-system/components/contents/physics/measure/area/scene";
import { motionAreas } from "@repo/design-system/components/contents/physics/measure/data";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface MotionAreaLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    displacement: ReactNode;
    distance: ReactNode;
    viewLabel: string;
  };
  /** The velocity the motion starts at, in m s⁻¹. */
  start: number;
  /** Each stretch of the motion: its duration in seconds and the velocity it ends at, in m s⁻¹, changing steadily. */
  stretches: readonly { readonly duration: number; readonly end: number }[];
  title: NonNullable<ReactNode>;
}

/**
 * A car drives a straight country road through stretches of steady speeding
 * up, steady speed and slowing down, past distance posts that count the
 * metres from where it started, and its velocity-time graph fills in under
 * the road as it goes. Each tinted area is the displacement in that stretch,
 * written in it once the stretch is over; below the axis the car reverses,
 * so that area counts negative. The car's place from the start is the sum
 * of the signed areas, while the distance it covered adds them all as
 * positive.
 */
export function MotionAreaLab({
  description,
  labels,
  start,
  stretches,
  title,
}: MotionAreaLabProps) {
  const quantity = useQuantity();
  const areas = motionAreas(start, stretches);
  const drive = { start, stretches };
  const [time, setTime] = useState(() => driveDuration(drive));

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="grass" reach={12} setting="field">
          <Suspense fallback={null}>
            <DriveScene drive={drive} onTime={setTime} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <AreaPlot areas={areas.areas} drive={drive} time={time} />
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.distance}
            value={
              <InlineMath math={quantity(areas.distance, "\\text{ m}", 1)} />
            }
          />
          <VisualFactTabular
            label={labels.displacement}
            value={
              <InlineMath
                math={quantity(areas.displacement, "\\text{ m}", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
