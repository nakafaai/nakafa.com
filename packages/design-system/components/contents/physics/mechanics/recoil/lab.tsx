import { recoil } from "@repo/design-system/components/contents/physics/mechanics/force";
import { RecoilScene } from "@repo/design-system/components/contents/physics/mechanics/recoil/scene";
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

interface RecoilLabProps {
  /** The mass of the bullet, in grams. */
  bulletMass: number;
  description: NonNullable<ReactNode>;
  labels: {
    energy: ReactNode;
    force: ReactNode;
    momentum: ReactNode;
    velocity: ReactNode;
    viewLabel: string;
  };
  /** The mass of the rifle, in kilograms. */
  rifleMass: number;
  /** The bullet's speed, in m s⁻¹. */
  speed: number;
  /** The distance over which the shoulder stops the rifle, in centimetres. */
  stop: number;
  title: NonNullable<ReactNode>;
}

/**
 * A rifle fires a bullet. Both were at rest, so their momenta after the shot
 * are equal and opposite: the heavy rifle kicks back slowly. The shoulder
 * then does work on the rifle equal to its kinetic energy as it stops it over
 * a short distance, which sets the average force.
 */
export function RecoilLab({
  bulletMass,
  description,
  labels,
  rifleMass,
  speed,
  stop,
  title,
}: RecoilLabProps) {
  const quantity = useQuantity();
  const shot = recoil({
    bullet: bulletMass / 1000,
    rifle: rifleMass,
    speed,
    stop: stop / 100,
  });

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} frameloop="always" reach={2.5} setting="field">
          <Suspense fallback={null}>
            <RecoilScene
              speed={speed}
              stop={stop / 100}
              velocity={shot.velocity}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.momentum}
            value={
              <InlineMath
                math={quantity(shot.momentum, "\\text{ kg m s}^{-1}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.velocity}
            value={
              <InlineMath
                math={quantity(shot.velocity, "\\text{ m s}^{-1}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.energy}
            value={<InlineMath math={quantity(shot.energy, "\\text{ J}", 2)} />}
          />
          <VisualFactTabular
            label={labels.force}
            value={<InlineMath math={quantity(shot.force, "\\text{ N}", 0)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
