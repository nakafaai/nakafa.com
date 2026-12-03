import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import { GateScene } from "@repo/design-system/components/contents/physics/measurement/gate/scene";
import {
  GATE_RANGE,
  gateReading,
} from "@repo/design-system/components/contents/physics/measurement/gate/timing";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Slider } from "@repo/design-system/components/ui/slider";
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

interface LightGateSpeedLabProps {
  description: NonNullable<ReactNode>;
  /** How far apart the gates first stand, in metres. */
  distance?: number;
  labels: {
    distance: string;
    speed: ReactNode;
    time: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A trolley rolling through two light gates. The track scale gives the
 * distance between the gates and the digital timer the time between the beams,
 * both base quantities; their ratio is the derived quantity speed.
 */
export function LightGateSpeedLab({
  description,
  distance: initialDistance = 0.6,
  labels,
  title,
}: LightGateSpeedLabProps) {
  const [distance, setDistance] = useState(initialDistance);
  const fixed = useFixed();
  const { speed, time } = gateReading(distance);

  return (
    <VisualCard
      onReset={() => {
        setDistance(initialDistance);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <div className="flex w-full flex-col gap-3">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span>{labels.distance}</span>
            <span className="shrink-0 tabular-nums">
              <InlineMath math={`d=${fixed(distance, "\\text{ m}", 2)}`} />
            </span>
          </div>
          <Slider
            aria-label={labels.distance}
            max={GATE_RANGE.max}
            min={GATE_RANGE.min}
            onValueChange={setDistance}
            step={0.05}
            value={distance}
          />
        </div>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={1.6} setting="lab">
          <Suspense fallback={null}>
            <GateScene distance={distance} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.time}
            value={<InlineMath math={`t=${fixed(time, "\\text{ s}", 3)}`} />}
          />
          <VisualFactTabular
            label={labels.speed}
            value={
              <InlineMath
                math={`v=\\frac{d}{t}=\\frac{${fixed(distance, "\\text{ m}", 2)}}{${fixed(time, "\\text{ s}", 3)}}=${fixed(speed, "\\text{ m/s}", 2)}`}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
