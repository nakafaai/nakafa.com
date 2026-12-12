import type { Schedule } from "@repo/design-system/components/contents/physics/renewable-energy/grid/load";
import {
  CAPACITY,
  dailyEnergy,
  hoursOver,
  peakLoad,
  ScheduleSchema,
} from "@repo/design-system/components/contents/physics/renewable-energy/grid/load";
import {
  GridScene,
  LOAD_COLORS,
} from "@repo/design-system/components/contents/physics/renewable-energy/grid/scene";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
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
import { Suspense, useState } from "react";

interface GridLoadCurveLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    capacity: ReactNode;
    chooseSchedule: string;
    energy: ReactNode;
    hours: ReactNode;
    peak: ReactNode;
    schedules: Record<Schedule, ReactNode>;
    viewLabel: string;
  };
  /** When the village cooks at first. */
  schedule?: Schedule;
  title: NonNullable<ReactNode>;
}

/**
 * A model village of 100 homes through one day on a 50 kW mini-grid, before
 * its hourly demand built as columns. Cooking all at once pushes the evening peak to 65 kW
 * and the lights go out for that hour; spreading the same cooking keeps the
 * peak at 35 kW. Both days use the same 330 kWh.
 */
export function GridLoadCurveLab({
  description,
  labels,
  schedule: initialSchedule = "together",
  title,
}: GridLoadCurveLabProps) {
  const [schedule, setSchedule] = useState<Schedule>(initialSchedule);
  const measure = useQuantity();
  const isSchedule = Schema.is(ScheduleSchema);

  return (
    <VisualCard
      onReset={() => {
        setSchedule(initialSchedule);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseSchedule}
          gridColumns="2"
          onValueChange={(value) => {
            if (isSchedule(value)) {
              setSchedule(value);
            }
          }}
          type="single"
          value={schedule}
          variant="outline"
        >
          {Arr.map(ScheduleSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.schedules[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={0} reach={0.7} setting="studio">
          <Suspense fallback={null}>
            <GridScene schedule={schedule} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.energy}
            value={
              <InlineMath
                math={measure(dailyEnergy(schedule), "\\text{ kWh}", 0)}
              />
            }
          />
          <VisualFactIndicator
            indicatorColor={LOAD_COLORS.demand}
            label={labels.peak}
            value={
              <InlineMath
                math={measure(peakLoad(schedule), "\\text{ kW}", 0)}
              />
            }
          />
          <VisualFactIndicator
            indicatorColor={LOAD_COLORS.limit}
            label={labels.capacity}
            value={<InlineMath math={measure(CAPACITY, "\\text{ kW}", 0)} />}
          />
          <VisualFactIndicator
            indicatorColor={LOAD_COLORS.short}
            label={labels.hours}
            value={
              <InlineMath
                math={measure(hoursOver(schedule), "\\text{ h}", 0)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
