import {
  FLOW_COLORS,
  FlowScene,
  PLANT_COLORS,
} from "@repo/design-system/components/contents/physics/renewable-energy/flow/scene";
import type { Plant } from "@repo/design-system/components/contents/physics/renewable-energy/flow/stages";
import {
  INPUT_ENERGY,
  PlantSchema,
  usefulEnergy,
} from "@repo/design-system/components/contents/physics/renewable-energy/flow/stages";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface EnergyFlowLossLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    choosePlant: string;
    efficiency: ReactNode;
    input: ReactNode;
    lost: ReactNode;
    plants: Record<Plant, ReactNode>;
    useful: ReactNode;
    viewLabel: string;
  };
  /** The plant whose chain is drawn first. */
  plant?: Plant;
  title: NonNullable<ReactNode>;
}

/**
 * 100 J entering five kinds of power plant, built as a band of glowing
 * acrylic that every machine thins out. Each loss bends down into the surroundings, the
 * band that reaches the end is the useful electricity, and together they
 * always make the 100 J that went in.
 */
export function EnergyFlowLossLab({
  description,
  labels,
  plant: initialPlant = "solar",
  title,
}: EnergyFlowLossLabProps) {
  const [plant, setPlant] = useState<Plant>(initialPlant);
  const measure = useQuantity();
  const useful = usefulEnergy(plant);
  const isPlant = Schema.is(PlantSchema);

  return (
    <VisualCard
      onReset={() => {
        setPlant(initialPlant);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.choosePlant}
          gridColumns="auto"
          onValueChange={(value) => {
            if (isPlant(value)) {
              setPlant(value);
            }
          }}
          type="single"
          value={plant}
          variant="outline"
        >
          {Arr.map(PlantSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.plants[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} reach={0.8} setting="dark">
          <Suspense fallback={null}>
            <FlowScene plant={plant} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={PLANT_COLORS[plant]}
            label={labels.input}
            value={<InlineMath math={measure(INPUT_ENERGY, "\\text{ J}", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={FLOW_COLORS.useful}
            label={labels.useful}
            value={<InlineMath math={measure(useful, "\\text{ J}", 2)} />}
          />
          <VisualFactIndicator
            indicatorColor={FLOW_COLORS.lost}
            label={labels.lost}
            value={
              <InlineMath
                math={measure(INPUT_ENERGY - useful, "\\text{ J}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.efficiency}
            value={
              <InlineMath
                math={measure((useful / INPUT_ENERGY) * 100, "\\%", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
