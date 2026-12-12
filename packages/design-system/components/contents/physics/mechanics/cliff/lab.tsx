import { CliffScene } from "@repo/design-system/components/contents/physics/mechanics/cliff/scene";
import { cliffDrop } from "@repo/design-system/components/contents/physics/mechanics/force";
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

interface CliffThrowLabProps {
  /** How long after A's throw B is released, in seconds. */
  delay: number;
  description: NonNullable<ReactNode>;
  /** The gravitational acceleration, in m s⁻². */
  gravity: number;
  /** The height of the cliff edge above the sea, in metres. */
  height: number;
  labels: {
    first: ReactNode;
    gap: ReactNode;
    second: ReactNode;
    viewLabel: string;
  };
  /** The speed ball A is thrown straight up at, in m s⁻¹. */
  speed: number;
  title: NonNullable<ReactNode>;
}

/**
 * Two balls leave a cliff edge above the sea: A thrown straight up, B dropped
 * from rest a little later. A spends time rising and coming back down past
 * the edge, so B can reach the sea first even though it starts later. Both
 * times run from the moment A is thrown.
 */
export function CliffThrowLab({
  delay,
  description,
  gravity,
  height,
  labels,
  speed,
  title,
}: CliffThrowLabProps) {
  const quantity = useQuantity();
  const drop = cliffDrop({ delay, gravity, height, speed });

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={3 * drop.peak} setting="sky">
          <Suspense fallback={null}>
            <CliffScene
              delay={delay}
              gravity={gravity}
              height={height}
              names={["A", "B"]}
              speed={speed}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={PLOT_COLORS.pink}
            label={labels.first}
            value={<InlineMath math={quantity(drop.first, "\\text{ s}", 2)} />}
          />
          <VisualFactIndicator
            indicatorColor={PLOT_COLORS.teal}
            label={labels.second}
            value={<InlineMath math={quantity(drop.second, "\\text{ s}", 2)} />}
          />
          <VisualFactTabular
            label={labels.gap}
            value={
              <InlineMath
                math={quantity(
                  Math.abs(drop.first - drop.second),
                  "\\text{ s}",
                  2
                )}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
