import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import { scientific } from "@repo/design-system/components/contents/physics/measurement/figures";
import {
  hairReading,
  OBJECTIVES,
  ObjectiveSchema,
} from "@repo/design-system/components/contents/physics/measurement/microscope/reticle";
import { MicroscopeScene } from "@repo/design-system/components/contents/physics/measurement/microscope/scene";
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

interface MicroscopeScaleLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseObjective: string;
    diameter: ReactNode;
    divisions: ReactNode;
    metres: ReactNode;
    oneDivision: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A hair seen through a compound microscope with a scale in its eyepiece.
 * Switch the objective: the turret turns to a stronger lens, the hair spans
 * more divisions at higher magnification, each division covers fewer
 * micrometres, and the diameter comes out the same, with more significant
 * figures, as a tiny number of metres.
 */
export function MicroscopeScaleLab({
  description,
  labels,
  title,
}: MicroscopeScaleLabProps) {
  const [objective, setObjective] =
    useState<typeof ObjectiveSchema.Type>("medium");
  const fixed = useFixed();
  const { diameter, divisions, figures } = hairReading(objective);
  const metres = scientific(diameter / 1_000_000, figures);
  const isObjective = Schema.is(ObjectiveSchema);

  return (
    <VisualCard
      onReset={() => {
        setObjective("medium");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseObjective}
          gridColumns="3"
          onValueChange={(value) => {
            if (isObjective(value)) {
              setObjective(value);
            }
          }}
          type="single"
          value={objective}
          variant="outline"
        >
          {Arr.map(ObjectiveSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              <InlineMath math={`${OBJECTIVES[option].power}\\times`} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={0.6} setting="lab">
          <Suspense fallback={null}>
            <MicroscopeScene objective={objective} onObjective={setObjective} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.oneDivision}
            value={
              <InlineMath
                math={fixed(
                  OBJECTIVES[objective].division,
                  "\\ \\mu\\text{m}",
                  objective === "high" ? 1 : 0
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.divisions}
            value={<InlineMath math={fixed(divisions, "", 1)} />}
          />
          <VisualFactTabular
            label={labels.diameter}
            value={
              <InlineMath
                math={fixed(
                  Math.round(diameter * 10 ** (figures - 2)) /
                    10 ** (figures - 2),
                  "\\ \\mu\\text{m}",
                  figures - 2
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.metres}
            value={
              <InlineMath
                math={`${fixed(metres.coefficient, "", figures - 1)}\\times10^{${metres.exponent}}\\text{ m}`}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
