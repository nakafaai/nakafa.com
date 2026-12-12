import { axisTicks } from "@repo/design-system/components/contents/physics/kinematics/ticks";
import type { DriveSchema } from "@repo/design-system/components/contents/physics/measure/area/drive";
import {
  areaLabels,
  driveDuration,
  graphRows,
  staggerLabels,
} from "@repo/design-system/components/contents/physics/measure/area/drive";
import { useReading } from "@repo/design-system/components/contents/simulation/quantity";
import { Area } from "@repo/design-system/components/evilcharts/charts/area/series";
import {
  EvilAreaChart,
  Grid,
  XAxis,
  YAxis,
} from "@repo/design-system/components/evilcharts/charts/area-chart";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { ReferenceDot, ReferenceLine, usePlotArea } from "recharts";
import { useFormatter } from "use-intl";

/** The room round the plot, in pixels. */
const MARGIN = { bottom: 4, left: 0, right: 16, top: 8 };

/** An area label's type: its size, the width of one of its characters and the room it keeps from the next label, in pixels. */
const LABEL = { character: 9, room: 8, size: 14 };

/**
 * The velocity-time graph of the drive under its road, in the card's
 * footer, drawn as far as the drive has got: the line the velocity follows,
 * the region between it and the time axis hatched teal above the axis,
 * where the car moves forward, and pink below it, where it moves backward. Once a
 * stretch is over, its area is written in it in metres, signed, so the sum
 * of the labels is where the car stands. Each axis names its quantity in
 * KaTeX.
 *
 * @param drive - The drive the graph tells
 * @param areas - The signed area of each stretch, in metres
 * @param time - How far the drive has got, in seconds
 */
export function AreaPlot({
  areas,
  drive,
  time,
}: {
  readonly areas: readonly number[];
  readonly drive: typeof DriveSchema.Type;
  readonly time: number;
}) {
  const formatter = useFormatter();
  const tick = (value: number) =>
    formatter.number(value, "math", { maximumFractionDigits: 1 });
  const duration = driveDuration(drive);
  const velocities = Arr.append(
    Arr.map(drive.stretches, (stretch) => stretch.end),
    drive.start
  );
  const across = Arr.filter(axisTicks(0, duration), (at) => at <= duration);
  const up = axisTicks(Math.min(0, ...velocities), Math.max(0, ...velocities));
  const config = {
    backward: {
      colors: { dark: [PLOT_COLORS.pink], light: [PLOT_COLORS.pink] },
      label: <InlineMath math="v<0" />,
    },
    forward: {
      colors: { dark: [PLOT_COLORS.teal], light: [PLOT_COLORS.teal] },
      label: <InlineMath math="v>0" />,
    },
  };
  return (
    <div className="flex flex-col gap-1 p-(--card-spacing) pb-0">
      <span className="text-muted-foreground text-sm">
        <InlineMath math="v\ (\text{m s}^{-1})" />
      </span>
      <EvilAreaChart
        animationType="none"
        chartProps={{ margin: MARGIN }}
        className="aspect-[1.6] max-h-64 sm:aspect-[2.6]"
        config={config}
        curveType="linear"
        data={graphRows(drive, time)}
      >
        <Grid />
        <XAxis
          dataKey="time"
          domain={[0, duration]}
          tickFormatter={tick}
          tickMargin={6}
          ticks={across}
          type="number"
        />
        <YAxis
          domain={[
            Option.getOrElse(Arr.head(up), () => 0),
            Option.getOrElse(Arr.last(up), () => 0),
          ]}
          tickFormatter={tick}
          tickMargin={6}
          ticks={up}
          type="number"
          width={40}
        />
        <ReferenceLine stroke="var(--foreground)" strokeOpacity={0.5} y={0} />
        <Area
          areaProps={{
            activeDot: false,
            baseValue: 0,
            dot: false,
            isAnimationActive: false,
            strokeWidth: 2.5,
            tooltipType: "none",
          }}
          dataKey="forward"
          strokeVariant="solid"
          variant="hatched"
        />
        <Area
          areaProps={{
            activeDot: false,
            baseValue: 0,
            dot: false,
            isAnimationActive: false,
            strokeWidth: 2.5,
            tooltipType: "none",
          }}
          dataKey="backward"
          strokeVariant="solid"
          variant="hatched"
        />
        <AreaLabels
          duration={duration}
          labels={areaLabels(drive, areas)}
          time={time}
        />
      </EvilAreaChart>
      <span className="text-muted-foreground self-end text-sm">
        <InlineMath math="t\ (\text{s})" />
      </span>
    </div>
  );
}

/**
 * The signed area of each stretch the drive has finished, written in its
 * region in metres. Labels too close to read side by side on the plot's
 * width stand high and low in their regions in turn, and every label keeps
 * the place it will have when the drive is over, so none moves as the
 * graph fills in.
 *
 * @param duration - How long the whole drive lasts, in seconds
 * @param labels - Where each stretch's area label stands, from `areaLabels`
 * @param time - How far the drive has got, in seconds
 */
function AreaLabels({
  duration,
  labels,
  time,
}: {
  readonly duration: number;
  readonly labels: ReturnType<typeof areaLabels>;
  readonly time: number;
}) {
  const plot = usePlotArea();
  const reading = useReading();
  if (!plot || plot.width <= 0) {
    return null;
  }
  const texts = Arr.map(labels, (label) => `${reading(label.area, 0)} m`);
  const widest = Math.max(0, ...Arr.map(texts, (text) => text.length));
  const gap = ((widest * LABEL.character + LABEL.room) * duration) / plot.width;

  return Arr.map(
    Arr.zip(staggerLabels(labels, gap), texts),
    ([label, text]) =>
      label.ends <= time && (
        <ReferenceDot
          fill="none"
          key={label.ends}
          label={{
            fill: "var(--foreground)",
            fontSize: LABEL.size,
            fontWeight: 600,
            position: "center",
            value: text,
          }}
          r={0}
          stroke="none"
          x={label.time}
          y={label.velocity}
        />
      )
  );
}
