import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  EYE_RANGE,
  parallaxReading,
  TRUE_VOLUME,
} from "@repo/design-system/components/contents/physics/measurement/parallax/meniscus";
import { ParallaxScene } from "@repo/design-system/components/contents/physics/measurement/parallax/scene";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Slider } from "@repo/design-system/components/ui/slider";
import {
  usePauseVisualScene,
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

interface ParallaxReadingLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    error: ReactNode;
    eye: string;
    reading: ReactNode;
    trueVolume: ReactNode;
    viewLabel: string;
  };
  /** How far above the meniscus the eye starts, in centimetres. */
  offset?: number;
  title: NonNullable<ReactNode>;
}

/**
 * Toolbar slider for the observer eye height inside `VisualCard` so dragging
 * pauses any active Play sweep before updating the offset.
 */
function EyeSlider({
  label,
  offset,
  onChange,
  valueMath,
}: {
  readonly label: string;
  readonly offset: number;
  readonly onChange: (next: number) => void;
  readonly valueMath: string;
}) {
  const pause = usePauseVisualScene();

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span>{label}</span>
        <span className="shrink-0 tabular-nums">
          <InlineMath math={valueMath} />
        </span>
      </div>
      <Slider
        aria-label={label}
        max={EYE_RANGE}
        min={-EYE_RANGE}
        onValueChange={(next) => {
          pause();
          onChange(next);
        }}
        step={0.5}
        value={offset}
      />
    </div>
  );
}

/**
 * An eye reading the water in a measuring cylinder. Move the eye up or down:
 * its sight line to the bottom of the meniscus crosses the scale on the front
 * wall higher or lower than the water, so the reading drifts from the truth.
 */
export function ParallaxReadingLab({
  description,
  labels,
  offset: initialOffset = 6,
  title,
}: ParallaxReadingLabProps) {
  const [offset, setOffset] = useState(initialOffset);
  const fixed = useFixed();
  const { error, reading } = parallaxReading(offset);
  const signed = (value: number, unit: string, digits: number) =>
    `${value > 0 ? "+" : ""}${fixed(value, unit, digits)}`;

  return (
    <VisualCard
      onReset={() => {
        setOffset(initialOffset);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <EyeSlider
          label={labels.eye}
          offset={offset}
          onChange={setOffset}
          valueMath={signed(offset, "\\text{ cm}", 1)}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={0.55} setting="lab">
          <Suspense fallback={null}>
            <ParallaxScene
              eyeLabel={labels.eye}
              initialOffset={initialOffset}
              offset={offset}
              onOffset={setOffset}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.trueVolume}
            value={<InlineMath math={fixed(TRUE_VOLUME, "\\text{ mL}", 1)} />}
          />
          <VisualFactTabular
            label={labels.reading}
            value={<InlineMath math={fixed(reading, "\\text{ mL}", 1)} />}
          />
          <VisualFactTabular
            label={labels.error}
            value={
              <InlineMath
                math={signed(Math.round(error * 10) / 10, "\\text{ mL}", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
