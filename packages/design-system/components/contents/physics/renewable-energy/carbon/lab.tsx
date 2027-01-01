import type { Fuel } from "@repo/design-system/components/contents/physics/renewable-energy/carbon/combustion";
import {
  carbonMass,
  dioxideMass,
  dioxidePerMegajoule,
  dioxideVolume,
  FuelSchema,
  oxygenTaken,
} from "@repo/design-system/components/contents/physics/renewable-energy/carbon/combustion";
import {
  CarbonScene,
  MASS_COLORS,
} from "@repo/design-system/components/contents/physics/renewable-energy/carbon/scene";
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

interface FuelCombustionCarbonLabProps {
  description: NonNullable<ReactNode>;
  /** The fuel on the burner first. */
  fuel?: Fuel;
  labels: {
    carbon: ReactNode;
    chooseFuel: string;
    dioxide: ReactNode;
    fuels: Record<Fuel, ReactNode>;
    oxygen: ReactNode;
    perEnergy: ReactNode;
    viewLabel: string;
    volume: ReactNode;
  };
  title: NonNullable<ReactNode>;
}

/**
 * 1 kg of coal, diesel or methane burns under a hood, and a bag on the
 * floor collects the carbon dioxide at its real size. The columns show where
 * its mass comes from: the fuel's carbon plus oxygen taken from the air, so
 * the gas weighs well over the 1 kg of fuel that burned.
 */
export function FuelCombustionCarbonLab({
  description,
  fuel: initialFuel = "coal",
  labels,
  title,
}: FuelCombustionCarbonLabProps) {
  const [fuel, setFuel] = useState<Fuel>(initialFuel);
  const measure = useQuantity();
  const isFuel = Schema.is(FuelSchema);

  return (
    <VisualCard
      onReset={() => {
        setFuel(initialFuel);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseFuel}
          gridColumns="3"
          onValueChange={(value) => {
            if (isFuel(value)) {
              setFuel(value);
            }
          }}
          type="single"
          value={fuel}
          variant="outline"
        >
          {Arr.map(FuelSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.fuels[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} reach={3} setting="lab">
          <Suspense fallback={null}>
            <CarbonScene fuel={fuel} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={MASS_COLORS.carbon}
            label={labels.carbon}
            value={
              <InlineMath math={measure(carbonMass(fuel), "\\text{ kg}", 2)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={MASS_COLORS.oxygen}
            label={labels.oxygen}
            value={
              <InlineMath math={measure(oxygenTaken(fuel), "\\text{ kg}", 2)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={MASS_COLORS.dioxide}
            label={labels.dioxide}
            value={
              <InlineMath math={measure(dioxideMass(fuel), "\\text{ kg}", 2)} />
            }
          />
          <VisualFactTabular
            label={labels.volume}
            value={
              <InlineMath
                math={measure(dioxideVolume(fuel), "\\text{ m}^3", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.perEnergy}
            value={
              <InlineMath
                math={measure(dioxidePerMegajoule(fuel), "\\text{ g/MJ}", 0)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
