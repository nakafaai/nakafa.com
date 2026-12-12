import { useFrame } from "@react-three/fiber";
import {
  CHART_YEARS,
  YIELD,
} from "@repo/design-system/components/contents/physics/renewable-energy/payback/years";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  ARRAY_DECK,
  RoofArray,
} from "@repo/design-system/components/three/energy/array";
import { panelSize } from "@repo/design-system/components/three/energy/cells";
import { Current } from "@repo/design-system/components/three/energy/current";
import { Home } from "@repo/design-system/components/three/energy/home";
import {
  onSlope,
  roofSpan,
  TILE_TOP,
} from "@repo/design-system/components/three/energy/roof";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useMemo, useRef } from "react";

/** The house under the solar roof: 9 m wide, 7 m deep, its 2.7 m walls under a 30° roof. */
const HOUSE = { depth: 7, overhang: 0.45, pitch: Math.PI / 6, walls: 2.7 };
const WIDTH = 9;

/** The 3 kWp array: ten panels of 300 W, five across in two rows, and how far down the slope its middle lies. */
const ARRAY = { columns: 5, down: 2.15, rows: 2 } as const;

/** How many wall seconds the five years of the account play in. */
const PLAY_SECONDS = 7;

/** The finest step of the played year the chart redraws at, in years. */
const YEAR_STEP = 0.05;

/** What the camera keeps in frame: the whole house and the array on its roof. */
const FRAME = {
  x: { max: WIDTH / 2 + 0.5, min: -WIDTH / 2 - 0.5 },
  y: { max: 5.1, min: 0 },
  z: { max: HOUSE.depth / 2 + 0.6, min: -HOUSE.depth / 2 },
} as const;

/**
 * The years of the energy account as the card plays them: five years in
 * seven seconds, told to `onYear` at every twentieth of a year, and all five
 * when the card stands still.
 */
export function AccountClock({
  onYear,
}: {
  readonly onYear: (year: number) => void;
}) {
  const { advance } = useTimeline(0, PLAY_SECONDS);
  const told = useRef(Number.NaN);
  useFrame((_, delta) => {
    const year =
      Math.round(((advance(delta) / PLAY_SECONDS) * CHART_YEARS) / YEAR_STEP) *
      YEAR_STEP;
    if (year !== told.current) {
      told.current = year;
      onYear(year);
    }
  });
  return null;
}

/**
 * A house with a 3 kWp solar roof in its garden: ten panels on rails over
 * the pantiles, and the electricity of each year pulsing down the cable to
 * the house, faster where the sun gives more. The account of the energy it
 * cost and gives back plays beside it, year by year.
 *
 * @param yieldPerPeak - The yearly yield per kWp, in kilowatt-hours
 */
export function PaybackScene({
  yieldPerPeak,
}: {
  readonly yieldPerPeak: number;
}) {
  const { length } = panelSize();
  const cable = useMemo(() => {
    const { length: slope, plate } = roofSpan(HOUSE);
    const edge = ARRAY.down + length + 0.02;
    return [
      onSlope(HOUSE, [2.3, TILE_TOP + ARRAY_DECK, edge - 0.05]),
      onSlope(HOUSE, [2.4, TILE_TOP + 0.03, edge + 0.25]),
      onSlope(HOUSE, [2.5, TILE_TOP + 0.03, slope - 0.15]),
      onSlope(HOUSE, [2.55, TILE_TOP - 0.02, slope + 0.12]),
      [2.6, plate - 0.5, HOUSE.depth / 2 + 0.06] as const,
      [2.6, 1.6, HOUSE.depth / 2 + 0.03] as const,
      [2.6, 1.5, HOUSE.depth / 2 - 0.1] as const,
    ] as const;
  }, [length]);
  const sunny = (yieldPerPeak - YIELD.min) / (YIELD.max - YIELD.min);

  return (
    <group>
      <CameraControls
        cameraPosition={[7.5, 5.2, 13]}
        cameraTarget={[0, 2.5, 0]}
        fov={34}
        framing="content"
        maxDistance={30}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={6}
      />
      <CameraBounds bounds={FRAME}>
        <Home
          depth={HOUSE.depth}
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
      </CameraBounds>
      <CameraBounds exclude>
        <Current
          color={PLOT_COLORS.teal}
          pace={0.2 + 0.3 * sunny}
          path={cable}
          pulses={6}
          radius={0.016}
        />
      </CameraBounds>
    </group>
  );
}
