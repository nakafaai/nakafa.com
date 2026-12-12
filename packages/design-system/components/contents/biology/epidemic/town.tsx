import { BiologyTrace } from "@repo/design-system/components/contents/biology/chart";
import type {
  Measures,
  Route,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import {
  immuneShare,
  outbreakOf,
  peakOf,
  reproductionOf,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import { TownSquare } from "@repo/design-system/components/contents/biology/epidemic/square";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Slider } from "@repo/design-system/components/ui/slider";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

/** The outbreak the card follows, in days. */
const DAYS = 120;

/** The people in the square. */
const PEOPLE = 160;

/** The measures a card can offer as sliders, in toolbar order. */
const MEASURES = ["masks", "washing", "vaccinated", "distancing"] as const;

/**
 * A town square of 60 m by 40 m where people stroll past a fountain while a
 * virus spreads. The outbreak follows the SIR model day by day, and each new
 * case appears beside someone already infected. Sliders set the share of
 * people who wear masks, wash their hands, are vaccinated or stay home; the
 * footer charts the shares susceptible, infected and recovered over the days
 * with a cursor on the day shown, and reads the reproduction number, the
 * peak, and each share on that day beside its colour.
 */
export function EpidemicSpreadLab({
  description,
  labels,
  measures,
  routes = ["air"],
  title,
}: {
  readonly description: NonNullable<ReactNode>;
  readonly labels: {
    readonly chooseRoute?: string;
    readonly distancing?: string;
    readonly immune: ReactNode;
    readonly infected: ReactNode;
    readonly masks?: string;
    readonly peak: ReactNode;
    readonly recovered: ReactNode;
    readonly reproduction: ReactNode;
    readonly routes?: Readonly<{ air: ReactNode; touch: ReactNode }>;
    readonly susceptible: ReactNode;
    readonly vaccinated?: string;
    readonly viewLabel: string;
    readonly washing?: string;
  };
  readonly measures: readonly (typeof MEASURES)[number][];
  readonly routes?: readonly Route[];
  readonly title: NonNullable<ReactNode>;
}) {
  const [values, setValues] = useState<Measures>({
    distancing: 0,
    masks: 0,
    vaccinated: 0,
    washing: 0,
  });
  const [route, setRoute] = useState<Route>(routes[0] ?? "air");
  const [day, setDay] = useState(DAYS);
  const quantity = useQuantity();
  const outbreak = useMemo(
    () => outbreakOf(values, route, DAYS),
    [values, route]
  );
  const today = outbreak[Math.min(DAYS, Math.round(day))];
  const rows = useMemo(
    () =>
      Arr.map(outbreak, (each) => ({
        infected: each.infected * 100,
        recovered: each.recovered * 100,
        susceptible: each.susceptible * 100,
        x: each.day,
      })),
    [outbreak]
  );

  return (
    <VisualCard
      onReset={() => {
        setValues({
          distancing: 0,
          masks: 0,
          vaccinated: 0,
          washing: 0,
        });
        setRoute(routes[0] ?? "air");
        setDay(DAYS);
      }}
    >
      <VisualCardHeader description={description} title={title} />

      {(measures.length > 0 || routes.length > 1) && (
        <VisualCardToolbar>
          {routes.length > 1 && labels.routes && (
            <ToggleGroup
              aria-label={labels.chooseRoute}
              onValueChange={(value: string) =>
                setRoute(value === "touch" ? "touch" : "air")
              }
              type="single"
              value={route}
              variant="outline"
            >
              {Arr.map(routes, (each) => (
                <ToggleGroupItem key={each} value={each}>
                  {labels.routes?.[each]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {Arr.map(
            Arr.filter(MEASURES, (measure) => Arr.contains(measures, measure)),
            (measure) => (
              <div
                className="flex min-w-40 flex-1 flex-col gap-2"
                key={measure}
              >
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span>{labels[measure]}</span>
                  <span className="tabular-nums">
                    {Math.round(values[measure] * 100)}%
                  </span>
                </div>
                <Slider
                  aria-label={labels[measure]}
                  max={1}
                  min={0}
                  onValueChange={(value: number) =>
                    setValues((current) => ({ ...current, [measure]: value }))
                  }
                  step={0.05}
                  value={values[measure]}
                />
              </div>
            )
          )}
        </VisualCardToolbar>
      )}

      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="concrete"
          reach={40}
          setting="field"
        >
          <Suspense fallback={null}>
            <TownSquare
              colors={STATE_COLORS}
              masked={Math.round(values.masks * PEOPLE)}
              measures={values}
              onDay={setDay}
              outbreak={outbreak}
              people={PEOPLE}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>

      <VisualCardSceneActions />

      <VisualCardFooter>
        <BiologyTrace
          cursor={{ x: today?.day ?? DAYS }}
          rows={rows}
          series={[
            {
              color: STATE_COLORS.susceptible,
              key: "susceptible",
              label: labels.susceptible,
            },
            {
              color: STATE_COLORS.infected,
              key: "infected",
              label: labels.infected,
            },
            {
              color: STATE_COLORS.recovered,
              key: "recovered",
              label: labels.recovered,
            },
          ]}
          top={100}
        />
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.reproduction}
            value={
              <InlineMath
                math={quantity(reproductionOf(values, route), "", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.peak}
            value={
              <InlineMath math={quantity(peakOf(outbreak) * 100, "\\%", 0)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={STATE_COLORS.susceptible}
            label={labels.susceptible}
            value={<Percent share={today?.susceptible ?? 0} />}
          />
          <VisualFactIndicator
            indicatorColor={STATE_COLORS.infected}
            label={labels.infected}
            value={<Percent share={today?.infected ?? 0} />}
          />
          <VisualFactIndicator
            indicatorColor={STATE_COLORS.recovered}
            label={labels.recovered}
            value={
              <Percent
                share={Math.max(
                  0,
                  (today?.recovered ?? 0) - immuneShare(values)
                )}
              />
            }
          />
          <VisualFactIndicator
            indicatorColor={STATE_COLORS.immune}
            label={labels.immune}
            value={<Percent share={immuneShare(values)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/** The four states a person can be in, each with its own mark colour. */
const STATE_COLORS = {
  immune: PLOT_COLORS.violet,
  infected: PLOT_COLORS.pink,
  recovered: PLOT_COLORS.teal,
  susceptible: PLOT_COLORS.slate,
} as const;

/** A share of the town written as a whole percentage. */
function Percent({ share }: { readonly share: number }) {
  const quantity = useQuantity();
  return <InlineMath math={quantity(share * 100, "\\%", 0)} />;
}
