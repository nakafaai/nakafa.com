import { LabSlider } from "@repo/design-system/components/contents/physics/canvas/slider";
import {
  AccountClock,
  PaybackScene,
} from "@repo/design-system/components/contents/physics/renewable-energy/payback/scene";
import {
  accountRows,
  CHART_YEARS,
  energyBalance,
  INVESTED_ENERGY,
  paybackYears,
  returnRatio,
  YIELD,
  yearlyEnergy,
} from "@repo/design-system/components/contents/physics/renewable-energy/payback/years";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import {
  TraceChart,
  TraceFill,
  TraceGuide,
  TracePoint,
} from "@repo/design-system/components/contents/simulation/trace";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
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
import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";
import { useFormatter, useLocale } from "use-intl";

/** The colors of the energy owed, the energy gained, and the moment it is repaid. */
const DEBT = PLOT_COLORS.pink;
const GAIN = PLOT_COLORS.teal;
const REPAID = PLOT_COLORS.amber;

/** The lowest and highest balance the chart has room for, in kilowatt-hours. */
const CHART_RANGE = [
  -INVESTED_ENERGY,
  energyBalance(YIELD.max, CHART_YEARS),
] as const;

/** The balances marked on the chart's side: zero, where the debt is repaid, and round gains. */
const CHART_TICKS = [0, 10_000, 20_000] as const;

/** The word for years in `locale`, as a unit is written after a number, for the chart's time axis. */
function yearsWord(locale: string) {
  return Arr.findFirst(
    new Intl.NumberFormat(locale, {
      style: "unit",
      unit: "year",
      unitDisplay: "long",
    }).formatToParts(CHART_YEARS),
    (part) => part.type === "unit"
  ).pipe(
    Option.map((part) => part.value),
    Option.getOrElse(() => "a")
  );
}

/**
 * The energy account over the first five years: it starts owing the energy
 * spent on making the system and climbs at the yearly yield, pink below
 * zero and teal above, with the payback time marked where it crosses zero.
 */
function AccountChart({
  shown,
  yieldPerPeak,
}: {
  readonly shown: number;
  readonly yieldPerPeak: number;
}) {
  const rows = useMemo(
    () => [...accountRows(yieldPerPeak, shown)],
    [shown, yieldPerPeak]
  );
  const payback = paybackYears(yieldPerPeak);
  const format = useFormatter();
  const years = yearsWord(useLocale());

  return (
    <TraceChart
      data={rows}
      series={[{ color: GAIN, curve: "linear", key: "balance" }]}
      tooltip={false}
      x={{
        domain: [0, CHART_YEARS],
        key: "year",
        label: <InlineMath math={`t\\,(\\text{${years}})`} />,
        ticks: Arr.range(0, CHART_YEARS),
      }}
      y={{
        domain: CHART_RANGE,
        label: <InlineMath math="E\,(\text{kWh})" />,
        ticks: CHART_TICKS,
      }}
    >
      <TraceFill color={DEBT} dataKey="debt" opacity={0.45} />
      <TraceFill color={GAIN} dataKey="gain" opacity={0.35} />
      <TracePoint
        color={DEBT}
        name={format.number(-INVESTED_ENERGY)}
        x={0}
        y={-INVESTED_ENERGY}
      />
      {shown >= payback ? (
        <>
          <TraceGuide color={REPAID} x={payback} />
          <TracePoint color={REPAID} x={payback} y={0} />
        </>
      ) : null}
    </TraceChart>
  );
}

interface SolarRoofPaybackLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    invested: ReactNode;
    lifetime: ReactNode;
    payback: ReactNode;
    viewLabel: string;
    yearly: ReactNode;
    yieldControl: string;
  };
  title: NonNullable<ReactNode>;
  /** The yearly yield per kWp at first, in kilowatt-hours. */
  yieldPerPeak?: number;
}

/**
 * A 3 kWp solar roof starts in energy debt: making it took 3900 kWh. Each
 * year of sunshine pays some back, and the chart crosses zero at the
 * payback time. A sunnier site pays back sooner and returns its energy
 * more times over its 25 years.
 */
export function SolarRoofPaybackLab({
  description,
  labels,
  title,
  yieldPerPeak: initialYield = 1300,
}: SolarRoofPaybackLabProps) {
  const [yieldPerPeak, setYield] = useState(initialYield);
  const [shown, setShown] = useState<number>(CHART_YEARS);
  const measure = useQuantity();

  return (
    <VisualCard
      onReset={() => {
        setYield(initialYield);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <LabSlider
          label={labels.yieldControl}
          max={YIELD.max}
          min={YIELD.min}
          name={labels.yieldControl}
          onValueChange={setYield}
          readout={
            <InlineMath math={measure(yieldPerPeak, "\\text{ kWh/kWp}", 0)} />
          }
          step={YIELD.step}
          value={yieldPerPeak}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} frameloop="always" reach={8} setting="field">
          <Suspense fallback={null}>
            <AccountClock onYear={setShown} />
            <PaybackScene yieldPerPeak={yieldPerPeak} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <AccountChart shown={shown} yieldPerPeak={yieldPerPeak} />
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={DEBT}
            label={labels.invested}
            value={
              <InlineMath math={measure(INVESTED_ENERGY, "\\text{ kWh}", 0)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={GAIN}
            label={labels.yearly}
            value={
              <InlineMath
                math={measure(yearlyEnergy(yieldPerPeak), "\\text{ kWh}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.payback}
            value={
              <InlineMath math={measure(paybackYears(yieldPerPeak), "", 2)} />
            }
          />
          <VisualFactTabular
            label={labels.lifetime}
            value={
              <InlineMath
                math={`${measure(returnRatio(yieldPerPeak), "", 1)}\\times`}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
