import {
  BATTERY_SIZES,
  chargeAt,
  dayRows,
  demandEnergy,
  SOLAR_PEAK,
  solarEnergy,
  storageDay,
} from "@repo/design-system/components/contents/physics/renewable-energy/storage/battery";
import {
  DayClock,
  START_HOUR,
  STORAGE_COLORS,
  StorageScene,
} from "@repo/design-system/components/contents/physics/renewable-energy/storage/scene";
import {
  clockTime,
  skyAt,
} from "@repo/design-system/components/contents/physics/renewable-energy/storage/sky";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import {
  TraceChart,
  TraceCursor,
  TraceFill,
  TracePoint,
} from "@repo/design-system/components/contents/simulation/trace";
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
import {
  VisualFactIndicator,
  VisualFactTabular,
} from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

/** The battery sizes as a Schema, for the toggle's values. */
const SizeSchema = Schema.Literals(["5", "10", "15"]);

/** The largest battery, which sets the top of the energy chart, in kilowatt-hours. */
const ENERGY_TOP = Math.max(...BATTERY_SIZES);

/** The top of the power chart, a little over the roof's peak, in kilowatts. */
const POWER_TOP = SOLAR_PEAK + 0.5;

/** The hours the charts mark along the day. */
const HOURS = [0, 6, 12, 18, 24] as const;

/**
 * The day's charts, one above the other on the same hours: the roof's power
 * and the post's demand in kilowatts above, and the battery's capacity
 * (dashed) and its charge up to the hour shown in kilowatt-hours below, with
 * the hour marked on both and written by the charge it has reached.
 */
function DayCharts({
  charges,
  hour,
  size,
}: {
  readonly charges: readonly number[];
  readonly hour: number;
  readonly size: number;
}) {
  const rows = useMemo(
    () => [...dayRows(charges, size, hour)],
    [charges, hour, size]
  );

  return (
    <div className="flex flex-col gap-4">
      <TraceChart
        data={rows}
        series={[
          { color: STORAGE_COLORS.solar, key: "solar" },
          { color: STORAGE_COLORS.demand, curve: "stepAfter", key: "demand" },
        ]}
        tooltip={false}
        x={{ domain: [0, 24], key: "hour", ticks: HOURS }}
        y={{
          domain: [0, POWER_TOP],
          label: <InlineMath math="P\,(\text{kW})" />,
          ticks: [0, 1, 2, SOLAR_PEAK],
        }}
      >
        <TraceCursor x={hour} />
      </TraceChart>
      <TraceChart
        data={rows}
        series={[
          {
            color: STORAGE_COLORS.charge,
            curve: "linear",
            dashed: true,
            key: "capacity",
            width: 1.5,
          },
          { color: STORAGE_COLORS.charge, curve: "linear", key: "charge" },
        ]}
        tooltip={false}
        x={{
          domain: [0, 24],
          key: "hour",
          label: <InlineMath math="t\,(\text{h})" />,
          ticks: HOURS,
        }}
        y={{
          domain: [0, ENERGY_TOP],
          label: <InlineMath math="E\,(\text{kWh})" />,
          ticks: [0, 5, 10, ENERGY_TOP],
        }}
      >
        <TraceFill
          color={STORAGE_COLORS.charge}
          dataKey="charge"
          opacity={0.3}
        />
        <TraceCursor x={hour} />
        <TracePoint
          color={STORAGE_COLORS.charge}
          name={clockTime(hour)}
          x={hour}
          y={chargeAt(charges, hour)}
        />
      </TraceChart>
    </div>
  );
}

interface SolarBatteryStorageLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseSize: string;
    demand: ReactNode;
    size: ReactNode;
    solar: ReactNode;
    unmet: ReactNode;
    viewLabel: string;
  };
  /** The battery's size at first, in kilowatt-hours. */
  size?: (typeof BATTERY_SIZES)[number];
  title: NonNullable<ReactNode>;
}

/**
 * A village health post on a 3 kWp solar roof with a battery, through one day.
 * The roof makes more than the post uses in the day, but the vaccine fridge and
 * the evening lights run after sunset, so the night depends on the battery: a
 * 5 kWh battery runs empty before morning, a 10 kWh one gets through.
 */
export function SolarBatteryStorageLab({
  description,
  labels,
  size: initialSize = 5,
  title,
}: SolarBatteryStorageLabProps) {
  const [size, setSize] = useState<number>(initialSize);
  const measure = useQuantity();
  const [hour, setHour] = useState(START_HOUR);
  const day = useMemo(() => storageDay(size), [size]);
  const sky = useMemo(() => skyAt(hour), [hour]);
  const isSize = Schema.is(SizeSchema);

  return (
    <VisualCard
      onReset={() => {
        setSize(initialSize);
        setHour(START_HOUR);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseSize}
          gridColumns="3"
          onValueChange={(value) => {
            if (isSize(value)) {
              setSize(Number(value));
            }
          }}
          type="single"
          value={String(size)}
          variant="outline"
        >
          {Arr.map(BATTERY_SIZES, (option) => (
            <ToggleGroupItem key={option} value={String(option)}>
              <InlineMath math={measure(option, "\\text{ kWh}", 0)} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          night={sky.night}
          reach={9}
          setting="field"
          sun={sky.toward}
        >
          <Suspense fallback={null}>
            <DayClock onHour={setHour} />
            <StorageScene
              charge={chargeAt(day.charges, hour)}
              hour={hour}
              size={size}
            />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <DayCharts charges={day.charges} hour={hour} size={size} />
        <VisualCardFacts>
          <VisualFactIndicator
            indicatorColor={STORAGE_COLORS.solar}
            label={labels.solar}
            value={
              <InlineMath math={measure(solarEnergy(), "\\text{ kWh}", 1)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={STORAGE_COLORS.demand}
            label={labels.demand}
            value={
              <InlineMath math={measure(demandEnergy(), "\\text{ kWh}", 1)} />
            }
          />
          <VisualFactIndicator
            indicatorColor={STORAGE_COLORS.charge}
            label={labels.size}
            value={<InlineMath math={measure(size, "\\text{ kWh}", 0)} />}
          />
          <VisualFactTabular
            label={labels.unmet}
            value={<InlineMath math={measure(day.unmet, "\\text{ kWh}", 1)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
