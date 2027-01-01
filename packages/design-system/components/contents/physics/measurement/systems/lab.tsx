import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import { scientific } from "@repo/design-system/components/contents/physics/measurement/figures";
import {
  ballIn,
  UnitSystemSchema,
} from "@repo/design-system/components/contents/physics/measurement/systems/ball";
import { SystemsScene } from "@repo/design-system/components/contents/physics/measurement/systems/scene";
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

/** The units each system writes, as KaTeX. */
const UNIT_TEXT = {
  cgs: { length: "\\text{ cm}", mass: "\\text{ g}" },
  fps: { length: "\\text{ ft}", mass: "\\text{ lb}" },
  mks: { length: "\\text{ m}", mass: "\\text{ kg}" },
} as const;

/** The decimals each system's diameter is written with, keeping three significant figures. */
const LENGTH_DECIMALS = { cgs: 1, fps: 3, mks: 3 } as const;

interface UnitSystemsLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseSystem: string;
    diameter: ReactNode;
    mass: ReactNode;
    systems: Record<typeof UnitSystemSchema.Type, ReactNode>;
    time: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A 16 lb bowling ball weighed on a dial platform scale and measured against
 * a rule with millimetres on one edge and inches on the other. Switch between
 * FPS, CGS and MKS: the dial is printed again in the chosen units, the needle
 * and the ball stay put, and only the numbers change.
 */
export function UnitSystemsLab({
  description,
  labels,
  title,
}: UnitSystemsLabProps) {
  const [system, setSystem] = useState<typeof UnitSystemSchema.Type>("mks");
  const fixed = useFixed();
  const { diameter, mass } = ballIn(system);
  const grams = scientific(mass, 3);
  const isSystem = Schema.is(UnitSystemSchema);

  return (
    <VisualCard
      onReset={() => {
        setSystem("mks");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseSystem}
          gridColumns="3"
          onValueChange={(value) => {
            if (isSystem(value)) {
              setSystem(value);
            }
          }}
          type="single"
          value={system}
          variant="outline"
        >
          {Arr.map(UnitSystemSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.systems[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} ground="epoxy" reach={3} setting="lab">
          <Suspense fallback={null}>
            <SystemsScene onSystem={setSystem} system={system} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.diameter}
            value={
              <InlineMath
                math={fixed(
                  diameter,
                  UNIT_TEXT[system].length,
                  LENGTH_DECIMALS[system]
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.mass}
            value={
              <InlineMath
                math={
                  system === "cgs"
                    ? `${fixed(grams.coefficient, "", 2)}\\times10^{${grams.exponent}}${UNIT_TEXT.cgs.mass}`
                    : fixed(
                        mass,
                        UNIT_TEXT[system].mass,
                        system === "fps" ? 1 : 2
                      )
                }
              />
            }
          />
          <VisualFactTabular
            label={labels.time}
            value={<InlineMath math="\text{s}" />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
