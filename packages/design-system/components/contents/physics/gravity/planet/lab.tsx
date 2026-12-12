import { planetRatios } from "@repo/design-system/components/contents/physics/gravity/kepler";
import { PlanetScene } from "@repo/design-system/components/contents/physics/gravity/planet/scene";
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
import { Suspense } from "react";

/** A ratio to the Earth's value, written as so many times. */
function Times({ value }: { readonly value: number }) {
  const quantity = useQuantity();
  return <InlineMath math={quantity(value, "\\times", 2)} />;
}

interface PlanetCompareLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    earthName: string;
    escape: ReactNode;
    gravity: ReactNode;
    orbit: ReactNode;
    period: ReactNode;
    planetName: string;
    viewLabel: string;
  };
  /** The planet's mass, in Earth masses. */
  mass: number;
  /** The planet's radius, in Earth radii. */
  radius: number;
  title: NonNullable<ReactNode>;
}

/**
 * The Earth and another planet side by side at the same scale, each with a
 * satellite skimming its surface. Surface gravity follows M/R², the escape
 * and orbital speeds follow √(M/R), and the period follows √(R³/M), so the
 * same planet can halve one quantity, keep another and double a third.
 */
export function PlanetCompareLab({
  description,
  labels,
  mass,
  radius,
  title,
}: PlanetCompareLabProps) {
  const ratios = planetRatios(mass, radius);

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          frameloop="always"
          reach={2 * (1 + radius)}
          setting="space"
        >
          <Suspense fallback={null}>
            <PlanetScene
              earthName={labels.earthName}
              period={ratios.period}
              planetName={labels.planetName}
              radius={radius}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.gravity}
            value={<Times value={ratios.gravity} />}
          />
          <VisualFactTabular
            label={labels.escape}
            value={<Times value={ratios.escape} />}
          />
          <VisualFactTabular
            label={labels.orbit}
            value={<Times value={ratios.orbit} />}
          />
          <VisualFactTabular
            label={labels.period}
            value={<Times value={ratios.period} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
