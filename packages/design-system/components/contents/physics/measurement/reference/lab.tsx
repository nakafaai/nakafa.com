import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  DESK_LENGTH,
  REFERENCES,
  ReferenceSchema,
  referenceCount,
} from "@repo/design-system/components/contents/physics/measurement/reference/pencils";
import { ReferenceScene } from "@repo/design-system/components/contents/physics/measurement/reference/scene";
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

interface CommonReferenceLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseReference: string;
    count: ReactNode;
    desk: ReactNode;
    length: ReactNode;
    references: Record<typeof ReferenceSchema.Type, ReactNode>;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * One desk measured with three friends' pencils and with a metre rule. The
 * pencils give three different counts for one desk; the metre rule gives
 * everyone the same number.
 */
export function CommonReferenceLab({
  description,
  labels,
  title,
}: CommonReferenceLabProps) {
  const [reference, setReference] =
    useState<typeof ReferenceSchema.Type>("short");
  const fixed = useFixed();
  const { count, exact } = referenceCount(reference);
  const isReference = Schema.is(ReferenceSchema);

  return (
    <VisualCard
      onReset={() => {
        setReference("short");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseReference}
          gridColumns="4"
          onValueChange={(value) => {
            if (isReference(value)) {
              setReference(value);
            }
          }}
          type="single"
          value={reference}
          variant="outline"
        >
          {Arr.map(ReferenceSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.references[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={-0.72} ground="epoxy" reach={1.5} setting="lab">
          <Suspense fallback={null}>
            <ReferenceScene reference={reference} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.length}
            value={
              <InlineMath
                math={
                  reference === "rule"
                    ? fixed(1, "\\text{ m}", 0)
                    : fixed(REFERENCES[reference] * 100, "\\text{ cm}", 0)
                }
              />
            }
          />
          <VisualFactTabular
            label={labels.count}
            value={
              <InlineMath
                math={`${exact ? "" : "\\approx "}${fixed(count, "", Number.isInteger(count) ? 0 : 1)}`}
              />
            }
          />
          <VisualFactTabular
            label={labels.desk}
            value={<InlineMath math={fixed(DESK_LENGTH, "\\text{ m}", 2)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
