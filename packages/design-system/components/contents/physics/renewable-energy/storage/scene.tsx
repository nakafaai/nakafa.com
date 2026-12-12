import { useFrame } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import {
  demand,
  solarPower,
} from "@repo/design-system/components/contents/physics/renewable-energy/storage/battery";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  ARRAY_DECK,
  RoofArray,
} from "@repo/design-system/components/three/energy/array";
import {
  BatteryCabinet,
  CABINET,
  CABINET_GLAND,
} from "@repo/design-system/components/three/energy/battery";
import { panelSize } from "@repo/design-system/components/three/energy/cells";
import { Current } from "@repo/design-system/components/three/energy/current";
import { Home } from "@repo/design-system/components/three/energy/home";
import {
  onSlope,
  roofSpan,
  TILE_TOP,
} from "@repo/design-system/components/three/energy/roof";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useMemo, useRef } from "react";

/** The colors of sunlight, demand and the battery's charge, shared by the scene, the chart and the facts. */
export const STORAGE_COLORS = {
  charge: PLOT_COLORS.teal,
  demand: PLOT_COLORS.pink,
  solar: PLOT_COLORS.amber,
} as const;

/** The hour the day starts from: the evening, when the post first leans on its battery. */
export const START_HOUR = 20;

/** How many wall seconds a whole day plays in. */
const DAY_SECONDS = 12;

/** The finest step of the played hour the card redraws at, in hours. */
const HOUR_STEP = 0.25;

/** The health post: 10 m wide, 7 m deep, its 2.8 m walls under a 30° roof. */
const HOUSE = { depth: 7, overhang: 0.45, pitch: Math.PI / 6, walls: 2.8 };
const WIDTH = 10;

/** The 3 kWp array: ten panels, five across in two rows, and how far down the slope its middle lies. */
const ARRAY = { columns: 5, down: 2.15, rows: 2 } as const;

/** Where the battery cabinet stands, beside the post's front corner. */
const CABINET_AT = [WIDTH / 2 + 0.9, 0, HOUSE.depth / 2 - 0.6] as const;

/** What the camera keeps in frame: the post, its roof and the battery beside it. */
const FRAME = {
  x: { max: CABINET_AT[0] + 0.5, min: -WIDTH / 2 - 0.3 },
  y: { max: 5.3, min: 0 },
  z: { max: HOUSE.depth / 2 + 0.6, min: -HOUSE.depth / 2 },
} as const;

/** The hour shown, written as a clock reads it. */
function clockTime(hour: number) {
  const whole = Math.floor(hour);
  const minutes = Math.round((hour - whole) * 60);
  return `${String(whole).padStart(2, "0")}{:}${String(minutes).padStart(2, "0")}`;
}

/**
 * The hours of the day as the card plays them: a day in twelve seconds from
 * the evening round again, told to `onHour` at every quarter hour. Stopping
 * the card takes it back to the evening.
 */
export function DayClock({
  onHour,
}: {
  readonly onHour: (hour: number) => void;
}) {
  const { advance } = useSimulationClock(0);
  const told = useRef(START_HOUR);
  useFrame((_, delta) => {
    const hour =
      Math.floor(
        ((START_HOUR + (advance(delta) * 24) / DAY_SECONDS) % 24) / HOUR_STEP
      ) * HOUR_STEP;
    if (hour !== told.current) {
      told.current = hour;
      onHour(hour);
    }
  });
  return null;
}

/**
 * A village health post on a 3 kWp solar roof with its battery cabinet
 * beside it, at one hour of the day. Spare sunlight pulses down to the
 * battery, the battery pulses into the post when the sun cannot carry it,
 * the gauge on the cabinet shows how full it is, and the windows stay lit
 * through the evening for as long as there is power.
 *
 * @param hour - The hour of the day shown
 * @param charge - The battery's charge at that hour, in kilowatt-hours
 * @param size - The battery's capacity, in kilowatt-hours
 */
export function StorageScene({
  charge,
  hour,
  size,
}: {
  readonly charge: number;
  readonly hour: number;
  readonly size: number;
}) {
  const { length } = panelSize();
  const ink = useLabelInk();
  const sun = solarPower(hour);
  const need = demand(hour);
  const charging = sun > need;
  const powered = charge > 1e-6 || sun >= need;
  const lit = powered && (hour >= 18 || hour < 6);
  const cables = useMemo(() => {
    const { length: slope, plate } = roofSpan(HOUSE);
    const edge = ARRAY.down + length + 0.02;
    const gland = [
      CABINET_AT[0] + CABINET_GLAND[0],
      CABINET_GLAND[1],
      CABINET_AT[2] + CABINET_GLAND[2],
    ] as const;
    return {
      solar: [
        onSlope(HOUSE, [2.3, TILE_TOP + ARRAY_DECK, edge - 0.05]),
        onSlope(HOUSE, [2.4, TILE_TOP + 0.03, edge + 0.25]),
        onSlope(HOUSE, [WIDTH / 2 - 0.3, TILE_TOP + 0.03, slope - 0.15]),
        onSlope(HOUSE, [WIDTH / 2 - 0.2, TILE_TOP - 0.02, slope + 0.12]),
        [WIDTH / 2 + 0.05, plate - 0.5, HOUSE.depth / 2 - 0.3] as const,
        [WIDTH / 2 + 0.05, 0.6, HOUSE.depth / 2 - 0.4] as const,
        [CABINET_AT[0] - CABINET.wide / 2, 0.35, gland[2] - 0.08] as const,
        gland,
      ] as const,
      supply: [
        [gland[0] - 0.12, gland[1] + 0.02, gland[2] + 0.02] as const,
        [CABINET_AT[0] - 0.2, 0.12, HOUSE.depth / 2 + 0.35] as const,
        [WIDTH / 2 - 0.6, 0.12, HOUSE.depth / 2 + 0.3] as const,
        [WIDTH / 2 - 1.6, 0.6, HOUSE.depth / 2 + 0.03] as const,
      ] as const,
    };
  }, [length]);

  return (
    <group>
      <CameraControls
        cameraPosition={[9, 5, 14]}
        cameraTarget={[0.6, 2.4, 0]}
        fov={34}
        framing="content"
        maxDistance={32}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={6}
      />
      <CameraBounds bounds={FRAME}>
        <Home
          depth={HOUSE.depth}
          glow={lit ? 1 : 0}
          overhang={HOUSE.overhang}
          pitch={HOUSE.pitch}
          roof={
            <group position={[0, 0, ARRAY.down]}>
              <RoofArray columns={ARRAY.columns} rows={ARRAY.rows} />
            </group>
          }
          walls={HOUSE.walls}
          width={WIDTH}
        />
        <group position={CABINET_AT}>
          <BatteryCabinet
            charge={charge / size}
            color={STORAGE_COLORS.charge}
          />
        </group>
      </CameraBounds>
      <CameraBounds exclude>
        <Current
          color={STORAGE_COLORS.solar}
          pace={charging ? 0.4 : 0}
          path={cables.solar}
          pulses={charging ? 8 : 0}
          radius={0.016}
        />
        <Current
          color={STORAGE_COLORS.charge}
          pace={!charging && charge > 1e-6 ? 0.5 : 0}
          path={cables.supply}
          pulses={!charging && charge > 1e-6 ? 4 : 0}
          radius={0.016}
        />
        <ThreeLabel
          color={ink}
          position={[CABINET_AT[0], CABINET.high + 0.55, CABINET_AT[2]]}
        >
          <InlineMath math={clockTime(hour)} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
