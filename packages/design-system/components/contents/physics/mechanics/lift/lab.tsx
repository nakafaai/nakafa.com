import { liftAcceleration } from "@repo/design-system/components/contents/physics/mechanics/force";
import { LiftScene } from "@repo/design-system/components/contents/physics/mechanics/lift/scene";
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
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

/** The four ways a lift can move with an acceleration of the given size. */
const CaseSchema = Schema.Literals([
  "upFaster",
  "upSlower",
  "downFaster",
  "downSlower",
]);
type Case = typeof CaseSchema.Type;

/** Whether the lift moves up in a case, and whether its acceleration points up. */
const MotionSchema = Schema.Struct({
  accelerationUp: Schema.Boolean,
  movingUp: Schema.Boolean,
});

/** Each case's direction of motion and direction of acceleration. */
const CASES = {
  downFaster: { accelerationUp: false, movingUp: false },
  downSlower: { accelerationUp: true, movingUp: false },
  upFaster: { accelerationUp: true, movingUp: true },
  upSlower: { accelerationUp: false, movingUp: true },
} as const satisfies Record<Case, typeof MotionSchema.Type>;

interface LiftScaleLabProps {
  description: NonNullable<ReactNode>;
  /** The gravitational field strength, in N kg⁻¹. */
  gravity: number;
  labels: {
    acceleration: ReactNode;
    cases: Record<Case, ReactNode>;
    motion: string;
    reading: ReactNode;
    viewLabel: string;
  };
  /** The student's mass, in kilograms. */
  mass: number;
  /** The scale reading the item gives, in newtons. */
  reading: number;
  title: NonNullable<ReactNode>;
}

/**
 * A student stands on scales in a lift. The scales read the normal force, so
 * a reading above the weight means an upward acceleration, whichever way the
 * lift moves. Step through the four ways a lift can move with an acceleration
 * of that size and see which two give the reading in the question.
 */
export function LiftScaleLab({
  description,
  gravity,
  labels,
  mass,
  reading: given,
  title,
}: LiftScaleLabProps) {
  const quantity = useQuantity();
  const size = Math.abs(liftAcceleration(mass, given, gravity));
  const [motion, setMotion] = useState<Case>("downSlower");
  const isCase = Schema.is(CaseSchema);
  const chosen = CASES[motion];
  const acceleration = chosen.accelerationUp ? size : -size;
  const normal = mass * (gravity + acceleration);

  return (
    <VisualCard
      onReset={() => {
        setMotion("downSlower");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.motion}
          gridColumns="4"
          onValueChange={(value) => {
            if (isCase(value)) {
              setMotion(value);
            }
          }}
          type="single"
          value={motion}
          variant="outline"
        >
          {Arr.map(CaseSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.cases[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={3} setting="lab">
          <Suspense fallback={null}>
            <LiftScene
              accelerationUp={chosen.accelerationUp}
              movingUp={chosen.movingUp}
              normal={normal}
              reading={quantity(normal, "", 0)}
              size={size}
              weight={mass * gravity}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.acceleration}
            value={
              <InlineMath
                math={quantity(acceleration, "\\text{ m s}^{-2}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.reading}
            value={<InlineMath math={quantity(normal, "\\text{ N}", 0)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
