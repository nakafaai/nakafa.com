import type { Descent } from "@repo/design-system/components/contents/physics/renewable-energy/lamp/drop";
import {
  BAG_MASS,
  DESCENT_MINUTES,
  DescentSchema,
  DROP_ENERGY,
  DROP_HEIGHT,
  descentSeconds,
  dropPower,
} from "@repo/design-system/components/contents/physics/renewable-energy/lamp/drop";
import { LampScene } from "@repo/design-system/components/contents/physics/renewable-energy/lamp/scene";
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

interface WeightLampEnergyLabProps {
  /** How slowly the bag sinks first. */
  descent?: Descent;
  description: NonNullable<ReactNode>;
  labels: {
    chooseDescent: string;
    drop: ReactNode;
    energy: ReactNode;
    mass: ReactNode;
    power: ReactNode;
    time: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A gravity lamp in a dark room: a 12 kg bag sinks 1.8 m and turns a small
 * generator that lights an LED. The bag always releases 216 J; a slower
 * descent spreads it over more minutes, so the lamp burns longer and dimmer.
 */
export function WeightLampEnergyLab({
  description,
  descent: initialDescent = "steady",
  labels,
  title,
}: WeightLampEnergyLabProps) {
  const [descent, setDescent] = useState<Descent>(initialDescent);
  const measure = useQuantity();
  const isDescent = Schema.is(DescentSchema);

  return (
    <VisualCard
      onReset={() => {
        setDescent(initialDescent);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseDescent}
          gridColumns="3"
          onValueChange={(value) => {
            if (isDescent(value)) {
              setDescent(value);
            }
          }}
          type="single"
          value={descent}
          variant="outline"
        >
          {Arr.map(DescentSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              <InlineMath
                math={measure(DESCENT_MINUTES[option], "\\text{ min}", 0)}
              />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="oak"
          reach={2.2}
          setting="dark"
        >
          <Suspense fallback={null}>
            <LampScene descent={descent} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.mass}
            value={<InlineMath math={measure(BAG_MASS, "\\text{ kg}", 0)} />}
          />
          <VisualFactTabular
            label={labels.drop}
            value={<InlineMath math={measure(DROP_HEIGHT, "\\text{ m}", 1)} />}
          />
          <VisualFactTabular
            label={labels.energy}
            value={<InlineMath math={measure(DROP_ENERGY, "\\text{ J}", 0)} />}
          />
          <VisualFactTabular
            label={labels.time}
            value={
              <InlineMath
                math={measure(descentSeconds(descent), "\\text{ s}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.power}
            value={
              <InlineMath math={measure(dropPower(descent), "\\text{ W}", 2)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
