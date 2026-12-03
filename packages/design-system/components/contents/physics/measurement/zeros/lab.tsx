import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import { scientific } from "@repo/design-system/components/contents/physics/measurement/figures";
import {
  RodToolSchema,
  RodUnitSchema,
  rodReading,
} from "@repo/design-system/components/contents/physics/measurement/zeros/rod";
import { ZerosScene } from "@repo/design-system/components/contents/physics/measurement/zeros/scene";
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

interface SignificantZerosLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseTool: string;
    chooseUnit: string;
    figures: ReactNode;
    measuredZeros: ReactNode;
    placeZeros: ReactNode;
    reading: ReactNode;
    scientific: ReactNode;
    tools: Record<typeof RodToolSchema.Type, ReactNode>;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/** The unit symbol of a reading, as KaTeX. */
const UNIT_TEXT = {
  cm: "\\text{ cm}",
  m: "\\text{ m}",
  mm: "\\text{ mm}",
} as const;

/**
 * One steel rod read with a tape measure, a steel ruler and a long vernier
 * caliper, and written in millimetres, centimetres or metres. A finer
 * instrument adds a measured zero; a change of unit only adds zeros that
 * hold place value, and the significant figures stay.
 */
export function SignificantZerosLab({
  description,
  labels,
  title,
}: SignificantZerosLabProps) {
  const [tool, setTool] = useState<typeof RodToolSchema.Type>("ruler");
  const [unit, setUnit] = useState<typeof RodUnitSchema.Type>("cm");
  const fixed = useFixed();
  const reading = rodReading(tool, unit);
  const readingMath = fixed(reading.value, UNIT_TEXT[unit], reading.decimals);
  const { coefficient, exponent } = scientific(reading.value, reading.figures);
  const isTool = Schema.is(RodToolSchema);
  const isUnit = Schema.is(RodUnitSchema);

  return (
    <VisualCard
      onReset={() => {
        setTool("ruler");
        setUnit("cm");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseTool}
          gridColumns="3"
          onValueChange={(value) => {
            if (isTool(value)) {
              setTool(value);
            }
          }}
          type="single"
          value={tool}
          variant="outline"
        >
          {Arr.map(RodToolSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.tools[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          aria-label={labels.chooseUnit}
          gridColumns="3"
          onValueChange={(value) => {
            if (isUnit(value)) {
              setUnit(value);
            }
          }}
          type="single"
          value={unit}
          variant="outline"
        >
          {Arr.map(RodUnitSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              <InlineMath math={UNIT_TEXT[option]} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={2.5} setting="lab">
          <Suspense fallback={null}>
            <ZerosScene
              readingMath={readingMath}
              tool={tool}
              toolLabel={labels.tools[tool]}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.reading}
            value={<InlineMath math={readingMath} />}
          />
          <VisualFactTabular
            label={labels.figures}
            value={<InlineMath math={`${reading.figures}`} />}
          />
          <VisualFactTabular
            label={labels.measuredZeros}
            value={<InlineMath math={`${reading.measuredZeros}`} />}
          />
          <VisualFactTabular
            label={labels.placeZeros}
            value={<InlineMath math={`${reading.placeZeros}`} />}
          />
          <VisualFactTabular
            label={labels.scientific}
            value={
              <InlineMath
                math={`${fixed(coefficient, "", reading.figures - 1)}\\times10^{${exponent}}${UNIT_TEXT[unit]}`}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
