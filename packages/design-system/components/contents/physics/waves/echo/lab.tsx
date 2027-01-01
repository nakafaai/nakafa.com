import { EchoScene } from "@repo/design-system/components/contents/physics/waves/echo/scene";
import { echo } from "@repo/design-system/components/contents/physics/waves/wave";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { Suspense } from "react";

interface EchoLabProps {
  /** The boat's speed toward the cliff, in metres per second. */
  boatSpeed: number;
  description: NonNullable<ReactNode>;
  /** The time from the horn to the echo, in seconds. */
  echoTime: number;
  labels: {
    back: ReactNode;
    boat: ReactNode;
    out: ReactNode;
    start: ReactNode;
    viewLabel: string;
  };
  /** The speed of sound in air, in metres per second. */
  soundSpeed: number;
  title: NonNullable<ReactNode>;
}

/**
 * A boat heading for a cliff sounds its horn and hears the echo a few
 * seconds later. The sound runs out to the cliff and back while the boat
 * keeps moving, so the echo meets it short of where it started. The paths
 * on the water grow with the sound's way out, its way back and the boat's
 * way forward, in the colours of their readings, and the sound's two ways
 * plus the boat's make twice the starting distance.
 */
export function EchoLab({
  boatSpeed,
  description,
  echoTime,
  labels,
  soundSpeed,
  title,
}: EchoLabProps) {
  const quantity = useQuantity();
  const trip = echo(boatSpeed, soundSpeed, echoTime);

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={trip.start / 2} setting="sky">
          <Suspense fallback={null}>
            <EchoScene boat={boatSpeed} sound={soundSpeed} time={echoTime} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.start}
            value={<InlineMath math={quantity(trip.start, "\\text{ m}", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={PLOT_COLORS.amber}
            label={labels.out}
            value={<InlineMath math={quantity(trip.start, "\\text{ m}", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={PLOT_COLORS.pink}
            label={labels.back}
            value={<InlineMath math={quantity(trip.back, "\\text{ m}", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={PLOT_COLORS.teal}
            label={labels.boat}
            value={
              <InlineMath math={quantity(trip.travelled, "\\text{ m}", 0)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
