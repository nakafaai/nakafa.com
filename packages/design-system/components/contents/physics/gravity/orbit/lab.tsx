import { keplerPeriod } from "@repo/design-system/components/contents/physics/gravity/kepler";
import { OrbitScene } from "@repo/design-system/components/contents/physics/gravity/orbit/scene";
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
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { Suspense } from "react";

interface OrbitRadiusLabProps {
  description: NonNullable<ReactNode>;
  /** The known satellite's height above the surface, in Earth radii. */
  knownHeight: number;
  /** The known satellite's period, in hours. */
  knownPeriod: number;
  labels: {
    knownName: string;
    knownRadius: ReactNode;
    otherName: string;
    otherPeriod: ReactNode;
    otherRadius: ReactNode;
    viewLabel: string;
  };
  /** The other satellite's height above the surface, in Earth radii. */
  otherHeight: number;
  title: NonNullable<ReactNode>;
}

/**
 * Two satellites in circular orbits round the Earth, drawn to scale. Each
 * one's height is measured from the surface, but Kepler's third law,
 * T² ∝ r³, takes the radius from the Earth's centre: the height plus one
 * Earth radius. The nearer satellite laps faster, at the period the law
 * gives.
 */
export function OrbitRadiusLab({
  description,
  knownHeight,
  knownPeriod,
  labels,
  otherHeight,
  title,
}: OrbitRadiusLabProps) {
  const quantity = useQuantity();
  const known = { period: knownPeriod, radius: knownHeight + 1 };
  const otherRadius = otherHeight + 1;
  const otherPeriod = keplerPeriod(known, otherRadius);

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
          reach={Math.max(known.radius, otherRadius)}
          setting="space"
        >
          <Suspense fallback={null}>
            <OrbitScene
              satellites={[
                {
                  color: PLOT_COLORS.amber,
                  name: labels.knownName,
                  period: knownPeriod,
                  radius: known.radius,
                },
                {
                  color: PLOT_COLORS.teal,
                  name: labels.otherName,
                  period: otherPeriod,
                  radius: otherRadius,
                },
              ]}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.knownRadius}
            value={<InlineMath math={`${quantity(known.radius, "", 1)}R`} />}
          />
          <VisualFactTabular
            label={labels.otherRadius}
            value={<InlineMath math={`${quantity(otherRadius, "", 1)}R`} />}
          />
          <VisualFactTabular
            label={labels.otherPeriod}
            value={<InlineMath math={quantity(otherPeriod, "\\text{ h}", 2)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
