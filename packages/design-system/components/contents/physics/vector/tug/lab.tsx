import {
  ropeForces,
  TeamsSchema,
} from "@repo/design-system/components/contents/physics/vector/tug/rope";
import { TugScene } from "@repo/design-system/components/contents/physics/vector/tug/scene";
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

interface TugOfWarForceLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    left: ReactNode;
    leftCount: ReactNode;
    leftName: string;
    net: ReactNode;
    right: ReactNode;
    rightCount: ReactNode;
    rightName: string;
    viewLabel: string;
  };
  /** The pullers on the left team at the start. */
  left: number;
  /** One puller's pull, in newtons. */
  pull: number;
  /** The pullers on the right team at the start. */
  right: number;
  title: NonNullable<ReactNode>;
}

/**
 * A tug of war on a playing field, with real people leaning on one rope. The
 * learner sets how many pull on each side: a team's force is that many times
 * one pull, the left team's points the opposite way, and the net force on
 * the rope is their sum, the zero vector when the teams match. While the
 * card plays, the rope gives toward the stronger team.
 */
export function TugOfWarForceLab({
  description,
  labels,
  left: startLeft,
  pull,
  right: startRight,
  title,
}: TugOfWarForceLabProps) {
  const quantity = useQuantity();
  const [left, setLeft] = useState(startLeft);
  const [right, setRight] = useState(startRight);
  const teams = Schema.decodeSync(TeamsSchema)({ left, pull, right });
  const forces = ropeForces(teams);

  return (
    <VisualCard
      onReset={() => {
        setLeft(startLeft);
        setRight(startRight);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <VisualSlider
            heading={labels.leftCount}
            label={labels.leftName}
            max={8}
            min={1}
            onValueChange={setLeft}
            readout={<InlineMath math={`${left}`} />}
            step={1}
            value={left}
          />
          <VisualSlider
            heading={labels.rightCount}
            label={labels.rightName}
            max={8}
            min={1}
            onValueChange={setRight}
            readout={<InlineMath math={`${right}`} />}
            step={1}
            value={right}
          />
        </div>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={9} setting="field">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[2.4, 8.4, 12.5]}
              cameraTarget={[0, 1.2, 0]}
              fov={30}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.05}
            />
            <TugScene teams={teams} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.left}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath math={quantity(forces.left, "\\text{ N}", 0)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.right}
            value={
              <span style={{ color: PLOT_COLORS.amber }}>
                <InlineMath math={quantity(forces.right, "\\text{ N}", 0)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.net}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath math={quantity(forces.net, "\\text{ N}", 0)} />
              </span>
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
