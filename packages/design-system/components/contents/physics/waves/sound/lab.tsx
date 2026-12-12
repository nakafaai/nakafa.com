import { SoundScene } from "@repo/design-system/components/contents/physics/waves/sound/scene";
import { fringeSpacing } from "@repo/design-system/components/contents/physics/waves/wave";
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
import { VisualSlider } from "@repo/design-system/components/visual/slider";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

interface SpeakerInterferenceLabProps {
  description: NonNullable<ReactNode>;
  /** The distance from the loudspeakers to the line the student walks, in metres. */
  distance: number;
  /** The frequency the signal generator starts at, in hertz. */
  frequency: number;
  labels: {
    frequency: ReactNode;
    frequencyName: string;
    spacing: ReactNode;
    viewLabel: string;
    wavelength: ReactNode;
  };
  /** The distance between the loudspeakers, in metres. */
  separation: number;
  /** The speed of sound in air, in metres per second. */
  speed: number;
  title: NonNullable<ReactNode>;
}

/**
 * Two loudspeakers on one signal generator on a playing field, seen from
 * above, and a student walking the listening line in front of them with a
 * sound meter. Where the waves from both arrive in step the sound is loud;
 * between those points it nearly vanishes. Change the frequency and watch
 * the wavelength, and with it the spacing of the loud points, change.
 */
export function SpeakerInterferenceLab({
  description,
  distance,
  frequency: start,
  labels,
  separation,
  speed,
  title,
}: SpeakerInterferenceLabProps) {
  const quantity = useQuantity();
  const [frequency, setFrequency] = useState(start);
  const wavelength = speed / frequency;
  const spacing = fringeSpacing(wavelength, separation, distance);

  return (
    <VisualCard
      onReset={() => {
        setFrequency(start);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <VisualSlider
          heading={labels.frequency}
          label={labels.frequencyName}
          max={Math.max(2000, start * 1.5)}
          min={Math.max(200, Math.round(start / 4 / 50) * 50)}
          onValueChange={setFrequency}
          readout={<InlineMath math={quantity(frequency, "\\text{ Hz}", 0)} />}
          step={50}
          value={frequency}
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
          reach={distance}
          setting="field"
        >
          <Suspense fallback={null}>
            <SoundScene
              distance={distance}
              separation={separation}
              wavelength={wavelength}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.wavelength}
            value={
              <InlineMath
                math={`\\lambda=${quantity(wavelength, "\\text{ m}", 2)}`}
              />
            }
          />
          <VisualFactTabular
            label={labels.spacing}
            value={
              <InlineMath math={`x=${quantity(spacing, "\\text{ m}", 2)}`} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
