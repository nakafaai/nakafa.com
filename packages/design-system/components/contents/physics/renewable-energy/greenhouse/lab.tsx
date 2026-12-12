import { LabSlider } from "@repo/design-system/components/contents/physics/canvas/slider";
import {
  ABSORBED_SUNLIGHT,
  ABSORPTANCE,
  backRadiation,
  surfaceEmission,
  surfaceTemperature,
} from "@repo/design-system/components/contents/physics/renewable-energy/greenhouse/layer";
import {
  GreenhouseScene,
  LIGHT_COLORS,
} from "@repo/design-system/components/contents/physics/renewable-energy/greenhouse/scene";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface GreenhouseLayerLabProps {
  /** The share of infrared the layer absorbs at first. */
  absorptance?: number;
  description: NonNullable<ReactNode>;
  labels: {
    absorptanceControl: string;
    back: ReactNode;
    celsius: ReactNode;
    emitted: ReactNode;
    kelvin: ReactNode;
    sunlight: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * Earth's surface under one layer of atmosphere. Sunlight passes through and
 * warms the ground, the ground gives off infrared, and the layer absorbs a
 * share of it and sends half of that back down. Raise the share and the
 * surface must warm until it sheds the sunlight plus the back radiation.
 */
export function GreenhouseLayerLab({
  absorptance: initialAbsorptance = 0.78,
  description,
  labels,
  title,
}: GreenhouseLayerLabProps) {
  const [absorptance, setAbsorptance] = useState(initialAbsorptance);
  const measure = useQuantity();
  const kelvin = surfaceTemperature(absorptance);

  return (
    <VisualCard
      onReset={() => {
        setAbsorptance(initialAbsorptance);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <LabSlider
          label={labels.absorptanceControl}
          max={ABSORPTANCE.max}
          min={ABSORPTANCE.min}
          name={labels.absorptanceControl}
          onValueChange={setAbsorptance}
          readout={<InlineMath math={measure(absorptance * 100, "\\%", 0)} />}
          step={ABSORPTANCE.step}
          value={absorptance}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={-0.08} reach={0.8} setting="studio">
          <Suspense fallback={null}>
            <GreenhouseScene absorptance={absorptance} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={LIGHT_COLORS.sunlight}
            label={labels.sunlight}
            value={
              <InlineMath
                math={measure(ABSORBED_SUNLIGHT, "\\text{ W/m}^2", 0)}
              />
            }
          />
          <VisualFactIndicator
            indicatorColor={LIGHT_COLORS.infrared}
            label={labels.emitted}
            value={
              <InlineMath
                math={measure(
                  surfaceEmission(absorptance),
                  "\\text{ W/m}^2",
                  0
                )}
              />
            }
          />
          <VisualFactIndicator
            indicatorColor={LIGHT_COLORS.infrared}
            label={labels.back}
            value={
              <InlineMath
                math={measure(backRadiation(absorptance), "\\text{ W/m}^2", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.kelvin}
            value={<InlineMath math={measure(kelvin, "\\text{ K}", 0)} />}
          />
          <VisualFactTabular
            label={labels.celsius}
            value={
              <InlineMath
                math={measure(kelvin - 273.15, "^\\circ\\text{C}", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
