import { LabSlider } from "@repo/design-system/components/contents/physics/canvas/slider";
import {
  cellEfficiency,
  cellTemperature,
  IRRADIANCE,
  panelBalance,
} from "@repo/design-system/components/contents/physics/renewable-energy/panel/balance";
import {
  PANEL_SUN,
  PanelScene,
  SHARE_COLORS,
} from "@repo/design-system/components/contents/physics/renewable-energy/panel/scene";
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

interface SolarPanelHeatLabProps {
  description: NonNullable<ReactNode>;
  /** The sunlight on the panel at first, in watts per square metre. */
  irradiance?: number;
  labels: {
    efficiency: ReactNode;
    electric: ReactNode;
    heat: ReactNode;
    input: ReactNode;
    irradianceControl: string;
    reflected: ReactNode;
    temperature: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A 1.6 m² solar panel on a roof. The sunlight on it splits into a thin
 * reflection, electricity, and heat, and the three always add back to the
 * input. Stronger sun heats the cells, so the panel turns a slightly smaller
 * share into electricity.
 */
export function SolarPanelHeatLab({
  description,
  irradiance: initialIrradiance = 1000,
  labels,
  title,
}: SolarPanelHeatLabProps) {
  const [irradiance, setIrradiance] = useState(initialIrradiance);
  const measure = useQuantity();
  const balance = panelBalance(irradiance);

  return (
    <VisualCard
      onReset={() => {
        setIrradiance(initialIrradiance);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <LabSlider
          label={labels.irradianceControl}
          max={IRRADIANCE.max}
          min={IRRADIANCE.min}
          name={labels.irradianceControl}
          onValueChange={setIrradiance}
          readout={
            <InlineMath math={measure(irradiance, "\\text{ W/m}^2", 0)} />
          }
          step={IRRADIANCE.step}
          value={irradiance}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          reach={4}
          setting="field"
          sun={PANEL_SUN}
        >
          <Suspense fallback={null}>
            <PanelScene irradiance={irradiance} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={SHARE_COLORS.input}
            label={labels.input}
            value={
              <InlineMath math={measure(balance.input, "\\text{ W}", 0)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={SHARE_COLORS.electric}
            label={labels.electric}
            value={
              <InlineMath math={measure(balance.electric, "\\text{ W}", 0)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={SHARE_COLORS.reflected}
            label={labels.reflected}
            value={
              <InlineMath math={measure(balance.reflected, "\\text{ W}", 0)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={SHARE_COLORS.heat}
            label={labels.heat}
            value={<InlineMath math={measure(balance.heat, "\\text{ W}", 0)} />}
          />
          <VisualFactTabular
            label={labels.temperature}
            value={
              <InlineMath
                math={measure(
                  cellTemperature(irradiance),
                  "^\\circ\\text{C}",
                  1
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.efficiency}
            value={
              <InlineMath
                math={measure(cellEfficiency(irradiance) * 100, "\\%", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
