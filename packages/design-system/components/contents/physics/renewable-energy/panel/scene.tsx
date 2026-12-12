import { panelBalance } from "@repo/design-system/components/contents/physics/renewable-energy/panel/balance";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  ARRAY_DECK,
  RoofArray,
} from "@repo/design-system/components/three/energy/array";
import {
  PANEL,
  panelSize,
} from "@repo/design-system/components/three/energy/cells";
import { Current } from "@repo/design-system/components/three/energy/current";
import { Heat } from "@repo/design-system/components/three/energy/heat";
import { Home } from "@repo/design-system/components/three/energy/home";
import {
  onSlope,
  roofSpan,
  TILE_TOP,
} from "@repo/design-system/components/three/energy/roof";
import { Beam } from "@repo/design-system/components/three/optic/beam";
import { SETTING_SUNS } from "@repo/design-system/components/three/stage/settings";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useMemo } from "react";

/** The color of each share of the sunlight, shared by the scene and the facts. */
export const SHARE_COLORS = {
  electric: PLOT_COLORS.orange,
  heat: PLOT_COLORS.pink,
  input: PLOT_COLORS.amber,
  reflected: getColor("SLATE", 300),
} as const;

/** The house the panel lies on: 7 m wide, 6 m deep, its 2.7 m walls under a 30° roof. */
const HOUSE = { depth: 6, overhang: 0.4, pitch: Math.PI / 6, walls: 2.7 };

/** How far down the front slope from the ridge the panel's middle lies, in metres. */
const DOWN_SLOPE = 1.75;

/** The power the widest beam carries, which a beam of `BEAM_RADIUS` draws. */
const FULL_POWER = 1600;
const BEAM_RADIUS = 0.085;

/** How far the beam of sunlight is drawn from the sun, and the reflection away from the glass, in metres. */
const SUN_REACH = 9;
const BOUNCE_REACH = 3.4;

/** The radius of a beam that carries `power` watts: its cross-section grows with the power it carries. */
function beamRadius(power: number) {
  return BEAM_RADIUS * Math.sqrt(power / FULL_POWER);
}

/**
 * A solar panel on a tiled roof in the sun, and where the sunlight on it
 * goes: a beam of sunlight in, as thick as the power it brings, a thin beam
 * reflected off the glass, the heat rising off the warm panel into the air,
 * and the electricity pulsing down its cable, each as strong as its share.
 *
 * @param irradiance - The sunlight on each square metre, in watts
 */
export function PanelScene({ irradiance }: { readonly irradiance: number }) {
  const balance = panelBalance(irradiance);
  const { length: slope } = roofSpan(HOUSE);
  const { length, width } = panelSize();
  const glass = TILE_TOP + ARRAY_DECK + PANEL.depth - 0.003;
  const flows = useMemo(() => {
    const middle = onSlope(HOUSE, [0, glass, DOWN_SLOPE]);
    const normal = [0, Math.cos(HOUSE.pitch), Math.sin(HOUSE.pitch)] as const;
    const sun = SETTING_SUNS.field;
    const facing = sun[0] * normal[0] + sun[1] * normal[1] + sun[2] * normal[2];
    const bounce = [
      2 * facing * normal[0] - sun[0],
      2 * facing * normal[1] - sun[1],
      2 * facing * normal[2] - sun[2],
    ] as const;
    const cable = [
      onSlope(HOUSE, [0.3, glass - 0.05, DOWN_SLOPE + length / 2 - 0.05]),
      onSlope(HOUSE, [0.34, TILE_TOP + 0.03, DOWN_SLOPE + length / 2 + 0.25]),
      onSlope(HOUSE, [0.38, TILE_TOP + 0.03, slope - 0.15]),
      onSlope(HOUSE, [0.4, TILE_TOP - 0.02, slope + 0.12]),
      [0.42, roofSpan(HOUSE).plate - 0.45, HOUSE.depth / 2 + 0.06] as const,
      [0.42, 1.6, HOUSE.depth / 2 + 0.03] as const,
    ] as const;
    return {
      bounce: [
        middle,
        [
          middle[0] + bounce[0] * BOUNCE_REACH,
          middle[1] + bounce[1] * BOUNCE_REACH,
          middle[2] + bounce[2] * BOUNCE_REACH,
        ],
      ] as const,
      cable,
      middle,
      sunlight: [
        [
          middle[0] + sun[0] * SUN_REACH,
          middle[1] + sun[1] * SUN_REACH,
          middle[2] + sun[2] * SUN_REACH,
        ],
        middle,
      ] as const,
    };
  }, [glass, length, slope]);
  const frame = {
    x: { max: 1.3, min: -1.3 },
    y: { max: flows.middle[1] + 1.1, min: flows.middle[1] - 0.75 },
    z: { max: flows.middle[2] + 0.9, min: flows.middle[2] - 0.9 },
  } as const;

  return (
    <group>
      <CameraControls
        cameraPosition={[-3.4, 7.2, 8.2]}
        cameraTarget={[0, flows.middle[1] + 0.2, flows.middle[2]]}
        fov={32}
        framing="content"
        maxDistance={16}
        maxPolarAngle={Math.PI / 2 - 0.06}
        minDistance={2.5}
      />
      <CameraBounds bounds={frame}>
        <Home
          depth={HOUSE.depth}
          overhang={HOUSE.overhang}
          pitch={HOUSE.pitch}
          roof={
            <group position={[0, 0, DOWN_SLOPE]}>
              <RoofArray columns={1} rows={1} />
            </group>
          }
          walls={HOUSE.walls}
          width={7}
        />
      </CameraBounds>
      <CameraBounds exclude>
        <Beam
          color={SHARE_COLORS.input}
          points={flows.sunlight}
          strength={0.9}
          width={beamRadius(balance.input)}
        />
        <Beam
          color={SHARE_COLORS.reflected}
          points={flows.bounce}
          strength={0.55}
          width={beamRadius(balance.reflected)}
        />
        <group position={flows.middle}>
          <Heat
            amount={balance.heat / FULL_POWER}
            color={SHARE_COLORS.heat}
            rise={1.3}
            size={[width * 0.9, length * 0.9]}
            tilt={HOUSE.pitch}
          />
        </group>
        <Current
          color={SHARE_COLORS.electric}
          path={flows.cable}
          pulses={Math.max(2, Math.round((balance.electric / 280) * 7))}
          radius={0.014}
        />
      </CameraBounds>
    </group>
  );
}
