import { useFrame } from "@react-three/fiber";
import type { Schedule } from "@repo/design-system/components/contents/physics/renewable-energy/grid/load";
import {
  CAPACITY,
  villageLoad,
} from "@repo/design-system/components/contents/physics/renewable-energy/grid/load";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Bars } from "@repo/design-system/components/three/energy/bars";
import { Hamlet } from "@repo/design-system/components/three/energy/cottage";
import {
  BOARD,
  CHART,
  HOUR_PITCH,
  HOUSES,
  hourAt,
  isLit,
} from "@repo/design-system/components/three/energy/hamlet";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";
import { useState } from "react";

/** The colours of the demand, the grid's capacity, and the hour the grid falls short. */
export const LOAD_COLORS = {
  demand: PLOT_COLORS.orange,
  limit: getColor("SLATE", 200),
  short: PLOT_COLORS.pink,
} as const;

/** How many wall seconds a whole day plays in. */
const DAY_SECONDS = 12;

/** The hour the day starts and ends on: just past the evening peak, so the still shows it. */
const DUSK = 18.5;

/** How tall one kilowatt stands in the chart. */
const KILOWATT = 0.0034;

/** The highest demand the chart has room for, in kilowatts. */
const CHART_TOP = 70;

/** The board, the chart and its labels, framed at every width. */
const FRAME = {
  x: { max: BOARD.long / 2, min: -BOARD.long / 2 },
  y: { max: CHART_TOP * KILOWATT + 0.1, min: 0 },
  z: { max: BOARD.deep / 2, min: -BOARD.deep / 2 },
} as const;

/** A label on the model: light ink on a dark halo, at the model's size. */
function Reading({
  anchorY = "middle",
  children,
  position,
}: {
  readonly anchorY?: "bottom" | "middle";
  readonly children: ReactNode;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX="left"
      anchorY={anchorY}
      color={getColor("WHITE")}
      fontSize={0.022}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0044}
      position={position}
    >
      {children}
    </ThreeLabel>
  );
}

/** The hour of the day the timeline has reached, from dusk round to dusk again. */
function useHour() {
  const { advance, playing } = useTimeline(0, DAY_SECONDS);
  const [hour, setHour] = useState(Math.floor(DUSK));

  useFrame((_, delta) => {
    const clock = (DUSK + (advance(delta) / DAY_SECONDS) * 24) % 24;
    const shown = Math.floor(clock);
    if (shown !== hour) {
      setHour(shown);
    }
  });

  return { hour, playing };
}

/**
 * A model village of 100 homes on a 50 kW mini-grid, ten houses standing
 * for them on a lawn, with the day's demand built behind them as a column
 * of acrylic for every hour and a dashed line at what the grid can supply.
 * While the card plays the day runs round from dusk to dusk: a line marks
 * the hour, the windows light up after dark, and in an hour whose column
 * passes the line, coloured as a shortfall, every light in the village
 * goes out.
 *
 * @param schedule - When the village cooks its rice
 */
export function GridScene({ schedule }: { readonly schedule: Schedule }) {
  const measure = useQuantity();
  const { hour, playing } = useHour();
  const load = villageLoad(schedule);
  const power = Option.getOrElse(Arr.get(load, hour), () => 0);
  const supplied = power <= CAPACITY + 1e-9;
  const cursor = hourAt(hour);

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.05, 0.42, 1.05]}
        cameraTarget={[0, 0.09, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <Hamlet
          lights={Arr.map(HOUSES, (_, index) => isLit(index, hour, supplied))}
        />
        <group position={[CHART.first, 0, CHART.back]}>
          <Bars
            columns={Arr.map(load, (value) => ({
              color:
                value > CAPACITY + 1e-9
                  ? LOAD_COLORS.short
                  : LOAD_COLORS.demand,
              value,
            }))}
            pitch={HOUR_PITCH}
            scale={KILOWATT}
          />
        </group>
        <GuideLine
          color={LOAD_COLORS.limit}
          dashed
          dashSize={0.012}
          gapSize={0.008}
          lineWidth={2.5}
          points={[
            [CHART.first - HOUR_PITCH / 2, CAPACITY * KILOWATT, CHART.back],
            [CHART.last + HOUR_PITCH / 2, CAPACITY * KILOWATT, CHART.back],
          ]}
        />
        <GuideLine
          color={getColor("WHITE")}
          lineWidth={2}
          points={[
            [cursor, 0, CHART.back + HOUR_PITCH / 2],
            [cursor, CHART_TOP * KILOWATT, CHART.back + HOUR_PITCH / 2],
          ]}
        />
        <Reading
          position={[
            CHART.first - HOUR_PITCH / 2,
            CAPACITY * KILOWATT + 0.016,
            CHART.back,
          ]}
        >
          <InlineMath
            math={`P_{\\max}=${measure(CAPACITY, "\\text{ kW}", 0)}`}
          />
        </Reading>
        <Reading
          anchorY="bottom"
          position={[
            CHART.first - HOUR_PITCH / 2,
            CHART_TOP * KILOWATT + 0.012,
            CHART.back,
          ]}
        >
          <span className="flex flex-col gap-1">
            <InlineMath math={`${String(hour).padStart(2, "0")}{:}00`} />
            <InlineMath math={`P=${measure(power, "\\text{ kW}", 0)}`} />
          </span>
        </Reading>
      </CameraBounds>
    </group>
  );
}
