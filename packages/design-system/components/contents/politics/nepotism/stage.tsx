import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@repo/design-system/components/ui/stepper";
import {
  VisualCard,
  VisualCardActions,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardFullscreen,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslations } from "use-intl";

interface Props {
  /** What the stages compare, under the title; the contract still leaves it optional. */
  description?: NonNullable<ReactNode>;
  labels: {
    delivery: ReactNode;
    election: ReactNode;
    selection: ReactNode;
  };
  title: NonNullable<ReactNode>;
}

/**
 * Renders the governance-stage comparison used by the nepotism article, with what each stage asks the reader to see.
 * The stages hold nothing but their names, so the footer says only where the chosen stage stands in the process.
 */
export function Stage({ description, title, labels }: Props) {
  const t = useTranslations("Common");
  const [step, setStep] = useState(2);
  const stages = [
    { step: 1, title: labels.selection },
    { step: 2, title: labels.election },
    { step: 3, title: labels.delivery },
  ];

  return (
    <VisualCard className="mb-4">
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody>
        <Stepper
          className="p-(--card-spacing)"
          onValueChange={setStep}
          value={step}
        >
          {Arr.map(stages, (stage) => (
            <StepperItem
              className="relative flex-1 flex-col!"
              key={stage.step}
              step={stage.step}
            >
              <StepperTrigger className="flex-col gap-3 rounded">
                <StepperIndicator />
                <div className="space-y-0.5 px-2">
                  <StepperTitle>{stage.title}</StepperTitle>
                </div>
              </StepperTrigger>
              {stage.step < stages.length && (
                <StepperSeparator className="absolute inset-x-0 top-3 left-[calc(50%+0.75rem+0.125rem)] -order-1 m-0 -translate-y-1/2 group-data-[orientation=horizontal]/stepper:w-[calc(100%-1.5rem-0.25rem)] group-data-[orientation=horizontal]/stepper:flex-none" />
              )}
            </StepperItem>
          ))}
        </Stepper>
      </VisualCardBody>
      <VisualCardActions>
        <VisualCardFullscreen />
      </VisualCardActions>
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={t("stage")}
            value={t("count-of", { count: step, total: stages.length })}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
