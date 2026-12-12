import { LabSlider } from "@repo/design-system/components/contents/physics/canvas/slider";
import {
  cookingHours,
  DUNG,
  gasEnergy,
  gasVolume,
  methaneVolume,
} from "@repo/design-system/components/contents/physics/renewable-energy/digester/biogas";
import { DigesterScene } from "@repo/design-system/components/contents/physics/renewable-energy/digester/scene";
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
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface BiogasDigesterLabProps {
  description: NonNullable<ReactNode>;
  /** The dung fed each day at first, in kilograms. */
  dung?: number;
  labels: {
    cooking: ReactNode;
    dungControl: string;
    energy: ReactNode;
    gas: ReactNode;
    methane: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A cutaway model of a household biogas digester. Dung goes in, microbes
 * break it down without oxygen, and the biogas collecting under the dome
 * runs to a kitchen stove. More dung each day means more gas, more chemical
 * energy and longer cooking.
 */
export function BiogasDigesterLab({
  description,
  dung: initialDung = 25,
  labels,
  title,
}: BiogasDigesterLabProps) {
  const [dung, setDung] = useState(initialDung);
  const measure = useQuantity();

  return (
    <VisualCard
      onReset={() => {
        setDung(initialDung);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <LabSlider
          label={labels.dungControl}
          max={DUNG.max}
          min={DUNG.min}
          name={labels.dungControl}
          onValueChange={setDung}
          readout={<InlineMath math={measure(dung, "\\text{ kg}", 0)} />}
          step={DUNG.step}
          value={dung}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} reach={0.7} setting="studio">
          <Suspense fallback={null}>
            <DigesterScene dung={dung} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.gas}
            value={
              <InlineMath math={measure(gasVolume(dung), "\\text{ m}^3", 1)} />
            }
          />
          <VisualFactTabular
            label={labels.methane}
            value={
              <InlineMath
                math={measure(methaneVolume(dung), "\\text{ m}^3", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.energy}
            value={
              <InlineMath
                math={measure(gasEnergy(dung) / 1e6, "\\text{ MJ}", 1)}
              />
            }
          />
          <VisualFactTabular
            label={labels.cooking}
            value={
              <InlineMath math={measure(cookingHours(dung), "\\text{ h}", 1)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
