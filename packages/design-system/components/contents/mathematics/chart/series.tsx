import { CategoryTick } from "@repo/design-system/components/contents/mathematics/chart/tick";
import { Bar } from "@repo/design-system/components/evilcharts/charts/composed/bar";
import { Line } from "@repo/design-system/components/evilcharts/charts/composed/line";
import {
  EvilComposedChart,
  Grid,
  XAxis,
  YAxis,
} from "@repo/design-system/components/evilcharts/charts/composed-chart";
import type { ChartConfig } from "@repo/design-system/components/evilcharts/ui/chart-config";
import {
  ChartTooltip,
  ChartTooltipContent,
} from "@repo/design-system/components/evilcharts/ui/tooltip";
import {
  VisualCard,
  VisualCardActions,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardFullscreen,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactIndicator } from "@repo/design-system/components/visual/fact";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option, Record as Rec, Result } from "effect";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { useFormatter, useTranslations } from "use-intl";

/** The palette a chart's series take in order, one color each. */
const SERIES_COLORS = [
  PLOT_COLORS.orange,
  PLOT_COLORS.teal,
  PLOT_COLORS.violet,
  PLOT_COLORS.amber,
  PLOT_COLORS.fuchsia,
] as const;

/** The key of one series in the rows the chart draws. */
const seriesKey = (index: number) => `series${index}`;

/** The color of one series, the palette repeating past its end. */
const seriesColor = (index: number) =>
  SERIES_COLORS[index % SERIES_COLORS.length];

/** The category where a series peaks and its value there, the first of equal peaks; none for a series with no value. */
function peakOf(
  values: readonly (number | null)[],
  categories: readonly string[]
) {
  const points = Arr.filterMap(categories, (category, index) => {
    const value = values[index];
    return value === null || value === undefined
      ? Result.failVoid
      : Result.succeed({ category, value });
  });
  return Arr.isReadonlyArrayNonEmpty(points)
    ? Option.some(
        Arr.reduce(points, points[0], (peak, point) =>
          point.value > peak.value ? point : peak
        )
      )
    : Option.none();
}

/**
 * Categories along one axis and named series of values over them, each drawn as bars or as a line.
 * Bars stand apart, as a bar chart's do, or touching, as a histogram's classes do. A missing value
 * leaves its category empty in that series. The footer is the chart's key: each series in its color with
 * the category where it peaks, so the chart draws no legend of its own.
 */
export function SeriesChart({
  bars = "apart",
  categories,
  description,
  series,
  title,
  valueLabel,
  valueRange,
}: {
  readonly bars?: "apart" | "touching" | undefined;
  readonly categories: readonly string[];
  readonly description: NonNullable<ReactNode>;
  readonly series: readonly {
    readonly label: string;
    readonly mark: "bar" | "line";
    readonly values: readonly (number | null)[];
  }[];
  readonly title: NonNullable<ReactNode>;
  readonly valueLabel?: string | undefined;
  readonly valueRange?:
    | { readonly max: number; readonly min: number }
    | undefined;
}) {
  const t = useTranslations("Common");
  const format = useFormatter();
  const config = useMemo(
    () =>
      Rec.fromEntries(
        Arr.map(series, (item, index) => [
          seriesKey(index),
          {
            colors: {
              dark: [seriesColor(index)],
              light: [seriesColor(index)],
            },
            label: item.label,
          },
        ])
      ) satisfies ChartConfig,
    [series]
  );
  const rows = useMemo(
    () =>
      Arr.map(
        categories,
        (name, category): Record<string, string | number | null> => ({
          name,
          ...Rec.fromEntries(
            Arr.map(series, (item, index): readonly [string, number | null] => [
              seriesKey(index),
              item.values[category] ?? null,
            ])
          ),
        })
      ),
    [categories, series]
  );

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody className="p-(--card-spacing)">
        <EvilComposedChart
          {...(bars === "touching" ? { barCategoryGap: 0, barGap: 0 } : {})}
          className="aspect-square sm:aspect-video"
          config={config}
          data={rows}
        >
          <Grid vertical={false} />
          <XAxis
            dataKey="name"
            height="auto"
            interval={0}
            tick={<CategoryTick />}
            tickMargin={10}
          />
          <YAxis
            tickMargin={10}
            {...(valueRange === undefined
              ? {}
              : { domain: [valueRange.min, valueRange.max] })}
            {...(valueLabel === undefined
              ? {}
              : {
                  label: {
                    angle: -90,
                    position: "insideLeft",
                    style: { textAnchor: "middle" },
                    value: valueLabel,
                  },
                })}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          {Arr.map(series, (item, index) =>
            item.mark === "bar" ? (
              <Bar
                dataKey={seriesKey(index)}
                key={seriesKey(index)}
                radius={bars === "touching" ? 0 : 4}
              />
            ) : (
              <Line
                dataKey={seriesKey(index)}
                key={seriesKey(index)}
                lineProps={{ activeDot: { r: 6 }, dot: { r: 4 } }}
              />
            )
          )}
        </EvilComposedChart>
      </VisualCardBody>
      <VisualCardActions>
        <VisualCardFullscreen />
      </VisualCardActions>
      <VisualCardFooter>
        <VisualCardFacts>
          {Arr.map(series, (item, index) => (
            <VisualFactIndicator
              indicatorColor={seriesColor(index)}
              key={seriesKey(index)}
              label={item.label}
              value={Option.match(peakOf(item.values, categories), {
                onNone: () => "-",
                onSome: ({ category, value }) =>
                  t("highest-at", {
                    category,
                    value: format.number(value, "math"),
                  }),
              })}
            />
          ))}
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
