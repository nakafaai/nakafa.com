import type { ProgressSchema } from "@repo/design-system/components/contents/biology/bacteria/dish";
import { ChemotaxisDish } from "@repo/design-system/components/contents/biology/bacteria/dish";
import {
  UNIT,
  useQuantity,
} from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { getColor } from "@repo/design-system/lib/color";
import { BOTANY_COLORS } from "@repo/design-system/lib/material/botany";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { Suspense, useState } from "react";

/** The cell that senses sugar is teal; the cell without receptors is grey. */
const SENSING = PLOT_COLORS.teal;
const MUTANT = getColor("GRAY");

/** The sugar spreading from the crystal is a faint warm haze. */
const SUGAR = BOTANY_COLORS.sucroseGold;

type Progress = typeof ProgressSchema.Type;

/**
 * Two Escherichia coli cells swim in a dish whose sugar comes from a crystal
 * on the right, seen down a microscope. Both run and tumble at random. One
 * senses the sugar and keeps its runs going while the sugar increases; the
 * other's receptors are missing. Over a minute the sensing cell drifts toward
 * the food and the other wanders, which is chemotaxis.
 */
export function ChemotaxisLab({
  description,
  labels,
  title,
}: {
  readonly description: NonNullable<ReactNode>;
  readonly labels: {
    readonly elapsed: ReactNode;
    readonly mutant: ReactNode;
    readonly sensing: ReactNode;
    readonly viewLabel: string;
  };
  readonly title: NonNullable<ReactNode>;
}) {
  const [progress, setProgress] = useState<Progress>({
    mutant: 0,
    seconds: 0,
    sensing: 0,
  });
  const quantity = useQuantity();

  const resetProgress = () => {
    setProgress({
      mutant: 0,
      seconds: 0,
      sensing: 0,
    });
  };

  return (
    <VisualCard onReset={resetProgress} onStop={resetProgress}>
      <VisualCardHeader description={description} title={title} />

      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={22} setting="microscope">
          <Suspense fallback={null}>
            <ChemotaxisDish
              mutantTint={MUTANT}
              onProgress={setProgress}
              sensingTint={SENSING}
              sugarTint={SUGAR}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>

      <VisualCardSceneActions />

      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.sensing}
            value={
              <InlineMath
                math={quantity(progress.sensing, "\\,\\mu\\text{m}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.mutant}
            value={
              <InlineMath
                math={quantity(progress.mutant, "\\,\\mu\\text{m}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.elapsed}
            value={
              <InlineMath math={quantity(progress.seconds, UNIT.time, 0)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
