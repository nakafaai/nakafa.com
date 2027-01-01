import { pendulumLine } from "@repo/design-system/components/contents/physics/measure/data";
import { MeasureSchema } from "@repo/design-system/components/contents/physics/measure/pendulum/plot";
import { PendulumScene } from "@repo/design-system/components/contents/physics/measure/pendulum/scene";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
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
import { Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

/** Where the lengths are measured to. */
type Measure = typeof MeasureSchema.Type;

interface PendulumGraphLabProps {
  description: NonNullable<ReactNode>;
  /** The gradient of the T² against l graph, in s² m⁻¹. */
  gradient: number;
  labels: {
    gravity: ReactNode;
    lengthIntercept: ReactNode;
    measure: string;
    measures: Record<Measure, ReactNode>;
    periodIntercept: ReactNode;
    viewLabel: string;
  };
  /** The radius of the bob, in metres. */
  radius: number;
  title: NonNullable<ReactNode>;
}

/**
 * A simple pendulum and its graph of T² against the measured length. The
 * period depends on the length to the centre of the bob, so lengths measured
 * to its top fall short by the radius: their line keeps the same gradient,
 * and so the same g, but moves left, cutting the T² axis above zero and the
 * length axis at minus the radius.
 */
export function PendulumGraphLab({
  description,
  gradient,
  labels,
  radius,
  title,
}: PendulumGraphLabProps) {
  const quantity = useQuantity();
  const [measure, setMeasure] = useState<Measure>("top");
  const isMeasure = Schema.is(MeasureSchema);
  const line = pendulumLine(gradient, measure === "top" ? radius : 0);

  return (
    <VisualCard
      onReset={() => {
        setMeasure("top");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.measure}
          onValueChange={(value) => {
            if (isMeasure(value)) {
              setMeasure(value);
            }
          }}
          type="single"
          value={measure}
          variant="outline"
        >
          <ToggleGroupItem value="top">{labels.measures.top}</ToggleGroupItem>
          <ToggleGroupItem value="centre">
            {labels.measures.centre}
          </ToggleGroupItem>
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={6} setting="lab">
          <Suspense fallback={null}>
            <PendulumScene
              gradient={gradient}
              measure={measure}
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
            value={
              <InlineMath
                math={quantity(line.gravity, "\\text{ m s}^{-2}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.periodIntercept}
            value={
              <InlineMath
                math={quantity(line.periodIntercept, "\\text{ s}^2", 3)}
              />
            }
          />
          <VisualFactTabular
            label={labels.lengthIntercept}
            value={
              <InlineMath
                math={quantity(line.lengthIntercept, "\\text{ m}", 3)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
