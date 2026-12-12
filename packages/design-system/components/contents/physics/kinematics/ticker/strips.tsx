import { axisTicks } from "@repo/design-system/components/contents/physics/kinematics/ticks";
import { Bar } from "@repo/design-system/components/evilcharts/charts/bar/series";
import {
  EvilBarChart,
  Grid,
  XAxis,
  YAxis,
} from "@repo/design-system/components/evilcharts/charts/bar-chart";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { useFormatter } from "use-intl";

const MARGIN = { bottom: 4, left: 0, right: 16, top: 12 };

/**
 * The tape cut into its tenth-second strips and stood side by side, in the
 * card's footer: each bar is one strip, as long as the trolley moved in its
 * tenth of a second, so the row of bars is a velocity-time chart. Equal bars
 * mean constant velocity; bars that grow or shrink by the same step mean
 * constant acceleration. Each axis names its quantity in KaTeX.
 *
 * @param strips - The length of each strip, in centimetres, in the order cut
 * @param seconds - How long one strip lasts, in seconds
 * @param tallest - The longest strip any motion of the lab cuts, so switching motion keeps one scale
 */
export function StripChart({
  seconds,
  strips,
  tallest,
}: {
  readonly seconds: number;
  readonly strips: readonly number[];
  readonly tallest: number;
}) {
  const formatter = useFormatter();
  const ticks = axisTicks(0, tallest);
  const data = Arr.map(strips, (length, index) => ({
    length,
    name: formatter.number((index + 1) * seconds, "math", {
      maximumFractionDigits: 2,
    }),
  }));
  const config = {
    length: {
      colors: { dark: [PLOT_COLORS.teal], light: [PLOT_COLORS.teal] },
      label: <InlineMath math="\Delta x" />,
    },
  };

  return (
    <div className="flex flex-col gap-1 p-(--card-spacing) pb-0">
      <span className="text-muted-foreground text-xs">
        <InlineMath math="\Delta x\ (\text{cm})" />
      </span>
      <EvilBarChart
        animationType="none"
        barCategoryGap="18%"
        chartProps={{ margin: MARGIN }}
        className="aspect-[1.6] max-h-56 sm:aspect-[2.6]"
        config={config}
        data={data}
      >
        <Grid vertical={false} />
        <XAxis dataKey="name" interval={0} tickMargin={6} />
        <YAxis
          dataKey="length"
          domain={[0, Option.getOrElse(Arr.last(ticks), () => tallest)]}
          tickFormatter={(value: number) =>
            formatter.number(value, "math", { maximumFractionDigits: 1 })
          }
          tickMargin={6}
          ticks={ticks}
          width={36}
        />
        <Bar dataKey="length" radius={2} />
      </EvilBarChart>
      <span className="text-muted-foreground self-end text-xs">
        <InlineMath math="t\ (\text{s})" />
      </span>
    </div>
  );
}
