import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import { scientific } from "@repo/design-system/components/contents/physics/measurement/figures";
import { StackScene } from "@repo/design-system/components/contents/physics/measurement/paper/scene";
import {
  StackSchema,
  stackReading,
} from "@repo/design-system/components/contents/physics/measurement/paper/stack";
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

interface PaperStackLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseStack: string;
    figures: ReactNode;
    reading: ReactNode;
    sheet: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A stack of paper beside a millimetre steel rule. Stack more sheets: the
 * reading gains digits, and one sheet's thickness, the reading over the exact
 * count, gains significant figures in its coefficient.
 */
export function PaperStackLab({
  description,
  labels,
  title,
}: PaperStackLabProps) {
  const [stack, setStack] = useState<typeof StackSchema.Type>("500");
  const fixed = useFixed();
  const reading = stackReading(stack);
  const sheet = scientific(reading.sheet, reading.figures);
  const isStack = Schema.is(StackSchema);

  return (
    <VisualCard
      onReset={() => {
        setStack("500");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseStack}
          gridColumns="4"
          onValueChange={(value) => {
            if (isStack(value)) {
              setStack(value);
            }
          }}
          type="single"
          value={stack}
          variant="outline"
        >
          {Arr.map(StackSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              <InlineMath math={`N=${option}`} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={1.6} setting="lab">
          <Suspense fallback={null}>
            <StackScene onStack={setStack} stack={stack} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.reading}
            value={
              <InlineMath math={fixed(reading.height, "\\text{ mm}", 0)} />
            }
          />
          <VisualFactTabular
            label={labels.figures}
            value={<InlineMath math={`${reading.figures}`} />}
          />
          <VisualFactTabular
            label={labels.sheet}
            value={
              <InlineMath
                math={`\\frac{${fixed(reading.height, "\\text{ mm}", 0)}}{${reading.sheets}}=${fixed(sheet.coefficient, "", reading.figures - 1)}\\times10^{${sheet.exponent}}\\text{ m}`}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
