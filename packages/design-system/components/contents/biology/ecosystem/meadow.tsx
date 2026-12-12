import { BiologyTrace } from "@repo/design-system/components/contents/biology/chart";
import { RiceField } from "@repo/design-system/components/contents/biology/ecosystem/field";
import type { Herd } from "@repo/design-system/components/contents/biology/ecosystem/population";
import {
  balanceOf,
  FIELD,
  historyOf,
} from "@repo/design-system/components/contents/biology/ecosystem/population";
import { useCycleClock } from "@repo/design-system/components/contents/simulation/clock";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

/** The years the card follows, sampled every tenth of a year. */
const YEARS = 20;
const EVERY = 0.1;

/** Played, a year passes in a second and a half. */
const YEARS_PER_SECOND = 1 / 1.5;

/** The rats the field starts with. */
const START_PREY = 150;

/** Played, the field rests three seconds at year 20 before it starts again. */
const REST = 3;

/**
 * A rice field seen from above, with the rats that eat its grain and the barn
 * owls that hunt them, as the Lotka-Volterra model runs them over 20 years.
 * The reader sets how many owls the field starts with. With `capacity`, the
 * rice can feed only that many rats, so the swings calm toward a balance;
 * without it, rats and owls cycle for ever. The footer charts both
 * populations over the years, with a cursor on the year the field shows.
 */
export function PredatorPreyLab({
  capacity,
  description,
  labels,
  title,
}: {
  readonly capacity?: number;
  readonly description: NonNullable<ReactNode>;
  readonly labels: {
    readonly peak: ReactNode;
    readonly predators: ReactNode;
    readonly prey: ReactNode;
    readonly start: string;
    readonly viewLabel: string;
    readonly year: ReactNode;
  };
  readonly title: NonNullable<ReactNode>;
}) {
  const [owls, setOwls] = useState(10);
  const [year, setYear] = useState(YEARS);
  const quantity = useQuantity();
  const rates = useMemo(
    () => ({ ...FIELD, capacity: capacity ?? Number.POSITIVE_INFINITY }),
    [capacity]
  );
  const history = useMemo(
    () => historyOf({ predators: owls, prey: START_PREY }, rates, YEARS, EVERY),
    [owls, rates]
  );
  const rows = useMemo(
    () =>
      Arr.map(history, (herd, index) => ({
        predators: herd.predators,
        prey: herd.prey,
        x: index * EVERY,
      })),
    [history]
  );
  const now =
    history[Math.min(history.length - 1, Math.round(year / EVERY))] ??
    balanceOf(rates);
  const peak = Arr.reduce(history, 0, (most, herd) =>
    Math.max(most, herd.prey)
  );

  return (
    <VisualCard
      onReset={() => {
        setOwls(10);
        setYear(YEARS);
      }}
    >
      <VisualCardHeader description={description} title={title} />

      <VisualCardToolbar>
        <div className="flex min-w-48 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span>{labels.start}</span>
            <span className="tabular-nums">{owls}</span>
          </div>
          <Slider
            aria-label={labels.start}
            max={40}
            min={2}
            onValueChange={(value: number) => {
              setOwls(value);
              setYear(0);
            }}
            step={1}
            value={owls}
          />
        </div>
      </VisualCardToolbar>

      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="soil"
          reach={6}
          setting="field"
        >
          <Suspense fallback={null}>
            <FieldYears history={history} onYear={setYear} year={year} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>

      <VisualCardSceneActions />

      <VisualCardFooter>
        <BiologyTrace
          cursor={{ x: Math.min(YEARS, year) }}
          rows={rows}
          series={[
            { color: HERD_COLORS.prey, key: "prey", label: labels.prey },
            {
              color: HERD_COLORS.predators,
              key: "predators",
              label: labels.predators,
            },
          ]}
        />
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={HERD_COLORS.prey}
            label={labels.prey}
            value={<InlineMath math={quantity(now.prey, "", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={HERD_COLORS.predators}
            label={labels.predators}
            value={<InlineMath math={quantity(now.predators, "", 0)} />}
          />
          <VisualFactTabular
            label={labels.peak}
            value={<InlineMath math={quantity(peak, "", 0)} />}
          />
          <VisualFactTabular
            label={labels.year}
            value={<InlineMath math={quantity(year, "", 1)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/** The two populations' mark colours. */
const HERD_COLORS = {
  predators: PLOT_COLORS.violet,
  prey: PLOT_COLORS.amber,
} as const;

/**
 * The field's clock: played, a year passes in a second and a half, the field
 * rests at year 20 and starts again; the card's `year` moves it while it
 * rests, and it reports every half year back to the card.
 */
function FieldYears({
  history,
  onYear,
  year,
}: {
  readonly history: readonly Herd[];
  readonly onYear: (year: number) => void;
  readonly year: number;
}) {
  const clock = useCycleClock({
    holdSeconds: REST,
    initial: 0,
    onValue: onYear,
    rate: YEARS_PER_SECOND,
    steps: YEARS * 2,
    total: YEARS,
    value: year,
  });
  return <RiceField clock={clock} every={EVERY} history={history} />;
}
