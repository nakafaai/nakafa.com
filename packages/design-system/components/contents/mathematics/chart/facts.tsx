import { useChartData } from "@repo/design-system/components/contents/mathematics/chart/context";
import { summarizeSeries } from "@repo/design-system/components/contents/mathematics/chart/summary";
import { InlineMath } from "@repo/design-system/components/markdown/math";

import { VisualCardFacts } from "@repo/design-system/components/visual/card";
import { VisualFact } from "@repo/design-system/components/visual/fact";
import { Array as Arr, Option } from "effect";
import { useFormatter, useTranslations } from "use-intl";

/**
 * The four readings of a chart with one series, in its footer: the category of
 * its highest value and of its lowest, the range between them, and its mean.
 */
export function ChartSummaryFacts() {
  const t = useTranslations("Common");
  const format = useFormatter();
  const { categories, series } = useChartData();
  const summary = Option.flatMap(Arr.head(series), (first) =>
    summarizeSeries(categories, first.values)
  );
  if (Option.isNone(summary)) {
    return null;
  }

  const { highest, lowest, mean, range } = summary.value;
  const formatMath = (value: number) =>
    format.number(value, "math").replaceAll(",", "{,}");

  return (
    <VisualCardFacts>
      <VisualFact
        label={t("highest")}
        value={
          <>
            {highest.category}: <InlineMath math={formatMath(highest.value)} />
          </>
        }
      />
      <VisualFact
        label={t("lowest")}
        value={
          <>
            {lowest.category}: <InlineMath math={formatMath(lowest.value)} />
          </>
        }
      />
      <VisualFact
        label={t("range")}
        value={<InlineMath math={formatMath(range)} />}
      />
      <VisualFact
        label={t("mean")}
        value={<InlineMath math={formatMath(mean)} />}
      />
    </VisualCardFacts>
  );
}
