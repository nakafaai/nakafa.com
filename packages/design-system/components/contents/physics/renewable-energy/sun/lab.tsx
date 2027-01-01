import { LabSlider } from "@repo/design-system/components/contents/physics/canvas/slider";
import {
  incidenceAngle,
  panelIrradiance,
  panelPower,
  SUN_HEIGHT,
  TILT,
} from "@repo/design-system/components/contents/physics/renewable-energy/sun/angle";
import { SunScene } from "@repo/design-system/components/contents/physics/renewable-energy/sun/scene";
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
import { Suspense, useMemo, useState } from "react";

interface SolarPanelAngleLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    incidence: ReactNode;
    irradiance: ReactNode;
    power: ReactNode;
    sunControl: string;
    tiltControl: string;
    viewLabel: string;
  };
  /** The sun's height at first, in degrees. */
  sun?: number;
  /** The panel's tilt at first, in degrees. */
  tilt?: number;
  title: NonNullable<ReactNode>;
}

/**
 * A solar panel on a stand under parallel rays of sunlight. Move the sun and
 * tilt the panel: it catches the most light when it faces the rays square
 * on, and each square metre collects 1000 cos θ watts, where θ is the angle
 * between the rays and the panel's normal.
 */
export function SolarPanelAngleLab({
  description,
  labels,
  sun: initialSun = 30,
  tilt: initialTilt = 0,
  title,
}: SolarPanelAngleLabProps) {
  const [sun, setSun] = useState(initialSun);
  const [tilt, setTilt] = useState(initialTilt);
  const measure = useQuantity();
  const toward = useMemo(() => {
    const angle = (sun * Math.PI) / 180;
    return [-Math.cos(angle), Math.sin(angle), 0] as const;
  }, [sun]);

  return (
    <VisualCard
      onReset={() => {
        setSun(initialSun);
        setTilt(initialTilt);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <LabSlider
          label={labels.sunControl}
          max={SUN_HEIGHT.max}
          min={SUN_HEIGHT.min}
          name={labels.sunControl}
          onValueChange={setSun}
          readout={<InlineMath math={measure(sun, "^\\circ", 0)} />}
          step={SUN_HEIGHT.step}
          value={sun}
        />
        <LabSlider
          label={labels.tiltControl}
          max={TILT.max}
          min={TILT.min}
          name={labels.tiltControl}
          onValueChange={setTilt}
          readout={<InlineMath math={measure(tilt, "^\\circ", 0)} />}
          step={TILT.step}
          value={tilt}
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
          reach={3}
          setting="field"
          sun={toward}
        >
          <Suspense fallback={null}>
            <SunScene sun={sun} tilt={tilt} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.incidence}
            value={
              <InlineMath
                math={measure(incidenceAngle(sun, tilt), "^\\circ", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.irradiance}
            value={
              <InlineMath
                math={measure(panelIrradiance(sun, tilt), "\\text{ W/m}^2", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.power}
            value={
              <InlineMath
                math={measure(panelPower(sun, tilt), "\\text{ W}", 0)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
