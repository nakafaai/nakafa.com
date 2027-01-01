import {
  BacterialGenerations,
  BacterialSpeeds,
  BacterialTimeProvider,
} from "@repo/design-system/components/contents/mathematics/bacterial/controls";
import type { BacterialFormulaType } from "@repo/design-system/components/contents/mathematics/bacterial/growth";
import {
  BacterialGrowthFrameInputSchema,
  getBacterialGrowthFrame,
} from "@repo/design-system/components/contents/mathematics/bacterial/growth";
import { DishScene } from "@repo/design-system/components/contents/mathematics/bacterial/scene";
import type { BacteriaStore } from "@repo/design-system/components/contents/mathematics/bacterial/store";
import {
  createBacteriaStore,
  shownGeneration,
} from "@repo/design-system/components/contents/mathematics/bacterial/store";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { ButtonGroup } from "@repo/design-system/components/ui/button-group";
import {
  useVisualScene,
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFact } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { useRequired } from "@repo/design-system/hooks/required";
import { Schema } from "effect";
import type { ReactNode } from "react";
import { createContext, Suspense, useState } from "react";
import { useFormatter, useTranslations } from "use-intl";
import { useStore } from "zustand";

/** How long one generation lasts at normal speed, in milliseconds. */
const GENERATION_MILLISECONDS = 1600;

interface BacterialGrowthProps {
  /** The type of formula to use. @default "geometric" */
  formulaType?: BacterialFormulaType;
  /** The initial count of bacteria. @default 1 */
  initialCount?: number;
  /** The labels to use for the animation. */
  labels?: {
    title?: NonNullable<ReactNode>;
    /** What the dish asks the reader to watch, under the title. */
    description?: NonNullable<ReactNode>;
    bacterial?: string;
  };
  /** The maximum number of generations to display. @default 6 */
  maxGenerations?: number;
  /** The ratio of bacterial growth. @default 2 */
  ratio?: number;
  /** The time interval in hours. @default 1 */
  timeInterval?: number;
  /** The time unit label (hours, minutes, etc.). @default "h" */
  timeUnit?: string;
}

/** One growth card's settings, its labels, and the store of what it shows. */
const BacteriaContext = createContext<{
  readonly bacterial: string;
  readonly formulaType: BacterialFormulaType;
  readonly initialCount: number;
  readonly maxGenerations: number;
  readonly ratio: number;
  readonly store: BacteriaStore;
  readonly timeInterval: number;
  readonly timeUnit: string;
} | null>(null);

/** Reads the surrounding growth card's settings and store. */
function useBacteria() {
  return useRequired(BacteriaContext, "useBacteria");
}

/** The generation the card shows now, and the counts of that generation and the next. */
function useGrowth() {
  const settings = useBacteria();
  const view = useVisualScene((card) => card.view, 0);
  const generation = useStore(settings.store, (state) =>
    shownGeneration(state, view)
  );
  const frameAt = (at: number) =>
    getBacterialGrowthFrame(
      Schema.decodeSync(BacterialGrowthFrameInputSchema)({
        formulaType: settings.formulaType,
        generation: at,
        initialCount: settings.initialCount,
        maxGenerations: settings.maxGenerations,
        ratio: settings.ratio,
      })
    );
  const frame = frameAt(generation);
  const next = frameAt(Math.min(generation + 1, settings.maxGenerations));
  return { frame, generation, next, settings, view };
}

/** The speed and the generation a learner may pick, above the dish. */
function BacteriaToolbar() {
  const { generation, settings, view } = useGrowth();
  const speed = useStore(settings.store, (state) => state.speed);
  return (
    <VisualCardToolbar>
      {/* The two choices read as one control at the default size, so neither stands at a width of its own. */}
      <ButtonGroup>
        <BacterialSpeeds
          onSpeedChange={(next) => settings.store.getState().pace(next)}
          speed={speed}
        />
        <BacterialGenerations
          generation={generation}
          maxGenerations={settings.maxGenerations}
          onGenerationChange={(next) =>
            settings.store.getState().show(next, view)
          }
        />
      </ButtonGroup>
    </VisualCardToolbar>
  );
}

/** The dish: the colony under the microscope, growing and dividing. */
function BacteriaDish() {
  const { frame, generation, next, settings, view } = useGrowth();
  const speed = useStore(settings.store, (state) => state.speed);
  return (
    <VisualCardBody
      aria-label={`${frame.bacteriaCount} ${settings.bacterial}`}
      className={threeSceneFrameVariants()}
      data-bacteria-count={frame.bacteriaCount}
      data-visible-bacteria-count={frame.bacteriaIds.length}
      render={<section />}
    >
      <ScienceStage reach={2} setting="microscope">
        <Suspense fallback={null}>
          <DishScene
            advance={() => settings.store.getState().show(generation + 1, view)}
            current={frame.bacteriaIds.length}
            generation={generation}
            interval={GENERATION_MILLISECONDS / speed}
            maxGenerations={settings.maxGenerations}
            next={next.bacteriaIds.length}
          />
        </Suspense>
      </ScienceStage>
    </VisualCardBody>
  );
}

/** The count and the time of the generation the dish shows. */
function BacteriaFacts() {
  const t = useTranslations("Common");
  const format = useFormatter();
  const { frame, generation, settings } = useGrowth();
  return (
    <VisualCardFooter>
      <VisualCardFacts>
        <VisualFact
          label={t("bacteria")}
          value={
            // aria-atomic makes a screen reader announce the count with its
            // subject, which is visually hidden because the label already shows it.
            <span aria-atomic="true" aria-live="polite">
              {format.number(frame.bacteriaCount, "math")}
              <span className="sr-only"> {t("bacteria")}</span>
            </span>
          }
        />
        <VisualFact
          label={t("time")}
          value={`${format.number(generation * settings.timeInterval, "math")} ${settings.timeUnit}`}
        />
      </VisualCardFacts>
    </VisualCardFooter>
  );
}

/**
 * Renders bacterial growth for exponential-growth lessons: a colony of cocci
 * under a light microscope grows and divides once each generation, played and
 * paused with the card's own play button, with the count and the time in its
 * footer.
 */
export function BacterialGrowth({
  ratio = 2,
  initialCount = 1,
  maxGenerations = 6,
  formulaType = "geometric",
  timeInterval = 1,
  timeUnit = "h",
  labels = {
    title: "Bacterial Growth",
    description: "Each generation, every cell divides in two.",
    bacterial: "Bacterial",
  },
}: BacterialGrowthProps) {
  const [store] = useState(createBacteriaStore);
  const time = { timeInterval, timeUnit };
  return (
    <BacteriaContext
      value={{
        bacterial: labels.bacterial ?? "",
        formulaType,
        initialCount,
        maxGenerations,
        ratio,
        store,
        timeInterval,
        timeUnit,
      }}
    >
      <BacterialTimeProvider time={time}>
        <VisualCard
          onReset={() => {
            store.getState().pace(1);
          }}
          onStop={() => {
            store.getState().show(0, store.getState().view);
          }}
        >
          <VisualCardHeader
            description={labels.description}
            title={labels.title}
          />
          <BacteriaToolbar />
          <BacteriaDish />
          <VisualCardSceneActions />
          <BacteriaFacts />
        </VisualCard>
      </BacterialTimeProvider>
    </BacteriaContext>
  );
}
