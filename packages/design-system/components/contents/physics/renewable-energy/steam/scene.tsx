import type { Fuel } from "@repo/design-system/components/contents/physics/renewable-energy/steam/cycle";
import {
  electricOutput,
  HEAT_INPUT,
  wasteHeat,
} from "@repo/design-system/components/contents/physics/renewable-energy/steam/cycle";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Current } from "@repo/design-system/components/three/energy/current";
import { Heat } from "@repo/design-system/components/three/energy/heat";
import {
  Chimney,
  Containment,
  CoolingTower,
  Hall,
  PipeRun,
  Stockpile,
} from "@repo/design-system/components/three/energy/plant";
import { LinePole } from "@repo/design-system/components/three/energy/pole";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";

/** The marks of the heat in, the electricity out and the heat the condenser hands on, shared by the scene and the facts. */
export const FLOW_COLORS = {
  electric: PLOT_COLORS.orange,
  heat: PLOT_COLORS.amber,
  waste: PLOT_COLORS.pink,
} as const;

/** Where each building stands along x, in metres. */
const SOURCE_X = -44;
const HALL = { deep: 18, high: 16, wide: 32, x: -6 } as const;
const TOWER = { high: 64, x: 42 } as const;

/** The steam main from the boiler (or reactor) to the turbine hall, and the cooling water run to the tower and back. */
const STEAM = [
  [SOURCE_X + 8, 12, 4],
  [SOURCE_X + 14, 12, 4],
  [HALL.x - HALL.wide / 2 - 0.5, 12, 4],
] as const;
const COOLING = [
  [HALL.x + HALL.wide / 2 + 0.5, 3, 5],
  [TOWER.x - 27, 3, 5],
  [TOWER.x - 24, 3, 5],
] as const;

/** The power line from the turbine hall's wall over three masts in front of the cooling tower, and the masts along it. */
const MASTS = [
  [14, 28],
  [34, 38],
  [56, 48],
] as const;
const MAST_HIGH = 22;
const LINE = [
  [HALL.x + 8, 10, HALL.deep / 2 + 0.1],
  ...Arr.map(MASTS, ([x, z]) => [x, MAST_HIGH + 0.12, z + 3] as const),
] as const;

/** What the camera keeps in frame: the heat source, the turbine hall and the cooling tower. */
const FRAME = {
  x: { max: TOWER.x + 28, min: SOURCE_X - 20 },
  y: { max: TOWER.high + 12, min: 0 },
  z: { max: 20, min: -16 },
} as const;

/** The pulses a flow of `power` watts carries, out of the plant's heat input. */
function pulsesFor(power: number) {
  return Math.max(2, Math.round((power / HEAT_INPUT) * 6));
}

/**
 * Where the heat is made: a coal-fired boiler house with its chimney and
 * stockpile, a gas-fired one with its slimmer stack and the gas main
 * coming in, or a reactor under its containment dome.
 */
function Source({ fuel }: { readonly fuel: Fuel }) {
  if (fuel === "uranium") {
    return <Containment wide={30} />;
  }
  const coal = fuel === "coal";
  return (
    <group>
      <Hall deep={16} high={coal ? 26 : 20} wide={18} />
      <group position={[-16, 0, -8]}>
        <Chimney high={coal ? 72 : 46} radius={coal ? 4.2 : 2.6} />
        <group position={[0, coal ? 72 : 46, 0]}>
          <Heat
            amount={coal ? 0.7 : 0.25}
            color={coal ? getColor("ZINC", 100) : getColor("WHITE")}
            rise={coal ? 26 : 16}
            size={[5, 5]}
          />
        </group>
      </group>
      {coal ? (
        <group position={[-18, 0, 15]}>
          <Stockpile high={8} />
        </group>
      ) : (
        <PipeRun
          path={[
            [-60, 1.2, 12],
            [-14, 1.2, 12],
            [-9.5, 1.2, 8.5],
          ]}
          radius={0.5}
        />
      )}
    </group>
  );
}

/**
 * A thermal power station fed 1000 MW of heat: its heat source on the left,
 * the turbine hall where the steam turns the turbine and the generator,
 * and the cooling tower that takes the heat the turbine cannot use. Heat
 * pulses along the steam main, electricity along the power line and waste
 * heat along the cooling water, each as strong as its share, and the
 * tower's plume is as large as the waste heat.
 *
 * @param fuel - What heats the boiler
 */
export function SteamScene({ fuel }: { readonly fuel: Fuel }) {
  const waste = wasteHeat(fuel);

  return (
    <group>
      <CameraControls
        cameraPosition={[10, 52, 190]}
        cameraTarget={[0, 18, 0]}
        fov={30}
        framing="content"
        maxDistance={400}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={50}
      />
      <CameraBounds bounds={FRAME}>
        <group position={[SOURCE_X, 0, 0]}>
          <Source fuel={fuel} />
        </group>
        <group position={[HALL.x, 0, 0]}>
          <Hall deep={HALL.deep} high={HALL.high} wide={HALL.wide} />
        </group>
        <group position={[TOWER.x, 0, 0]}>
          <CoolingTower high={TOWER.high} />
        </group>
        <PipeRun path={STEAM} radius={0.9} />
        <PipeRun path={COOLING} radius={0.8} />
      </CameraBounds>
      <CameraBounds exclude>
        {Arr.map(MASTS, ([x, z]) => (
          <group key={x} position={[x, 0, z]}>
            <LinePole arm={7} high={MAST_HIGH} radius={0.35} steel />
          </group>
        ))}
        <group position={[TOWER.x, TOWER.high, 0]}>
          <Heat
            amount={waste / HEAT_INPUT}
            color={getColor("WHITE")}
            rise={40}
            size={[22, 22]}
          />
        </group>
        <Current
          bare
          color={FLOW_COLORS.heat}
          pace={0.35}
          path={Arr.map(STEAM, ([x, y, z]) => [x, y + 1, z] as const)}
          pulses={pulsesFor(HEAT_INPUT)}
          radius={0.3}
        />
        <Current
          bare
          color={FLOW_COLORS.waste}
          pace={0.25}
          path={Arr.map(COOLING, ([x, y, z]) => [x, y + 0.9, z] as const)}
          pulses={pulsesFor(waste)}
          radius={0.3}
        />
        <Current
          color={FLOW_COLORS.electric}
          pace={0.4}
          path={LINE}
          pulses={pulsesFor(electricOutput(fuel))}
          radius={0.12}
        />
      </CameraBounds>
    </group>
  );
}
