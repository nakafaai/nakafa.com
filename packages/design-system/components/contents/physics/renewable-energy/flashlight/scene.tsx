import { useFrame } from "@react-three/fiber";
import type { Bulb } from "@repo/design-system/components/contents/physics/renewable-energy/flashlight/bulb";
import {
  BATTERY_ENERGY,
  heatPower,
  INPUT_POWER,
  lightPower,
  RUN_TIME,
} from "@repo/design-system/components/contents/physics/renewable-energy/flashlight/bulb";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Easel } from "@repo/design-system/components/three/apparatus/easel";
import { Stand } from "@repo/design-system/components/three/apparatus/stand";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Flashlight } from "@repo/design-system/components/three/energy/flashlight";
import { Plume } from "@repo/design-system/components/three/energy/plume";
import {
  beamRadius,
  brightnessOf,
  FRONT,
} from "@repo/design-system/components/three/energy/torch";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Glow } from "@repo/design-system/components/three/optic/beam";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { useState } from "react";

/** How many wall seconds the 7.5 h of battery life plays in. */
const PLAY_SECONDS = 8;

/** How high the flashlight's axis runs over the bench, and where its tail is along it. */
const AXIS = 0.15;
const TAIL = -0.32;

/** Where the screen stands, and how far the beam travels from the lens to it. */
const SCREEN_X = 0.3;
const THROW = SCREEN_X - (TAIL + FRONT);

/** The screen's size: wide enough for the whole pool of light. */
const SCREEN = { tall: 0.24, wide: 0.28 } as const;

/** Where the retort stand holding the flashlight stands, as x and z, behind its barrel. */
const STAND = [TAIL + 0.075, -0.25] as const;

/** The flashlight, its stand and the screen, framed at every width. */
const FRAME = {
  x: { max: SCREEN_X + 0.03, min: TAIL - 0.02 },
  y: { max: AXIS + SCREEN.tall / 2 + 0.02, min: 0 },
  z: { max: SCREEN.wide / 2, min: -SCREEN.wide / 2 },
} as const;

/** The ink of each reading: the light's amber, the heat's pink, and the cells' plain ink. */
export const READING_COLORS = {
  cells: getColor("SLATE", 100),
  heat: PLOT_COLORS.pink,
  light: PLOT_COLORS.amber,
} as const;

/** A label in the dark room: light ink on a dark halo, at the bench's size. */
function Reading({
  children,
  color,
  position,
}: {
  readonly children: ReactNode;
  readonly color: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX="left"
      color={color}
      fontSize={0.016}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0009}
      position={position}
    >
      {children}
    </ThreeLabel>
  );
}

/**
 * A flashlight held level in a retort stand in a darkened laboratory,
 * shining at a white screen. Its shell is cut away to show its two AA cells
 * and its bulb. While the card plays the cells drain over their 7.5 h,
 * sped up: the bulb draws 1 W throughout, a share of it leaves as the light
 * that lands on the screen and the rest as heat rising off the head, and
 * the beam goes out when the cells are flat, whichever bulb it is.
 *
 * @param bulb - The bulb in the flashlight
 * @param labels - The words beside the light's and the heat's power
 */
export function FlashlightScene({
  bulb,
  labels,
}: {
  readonly bulb: Bulb;
  readonly labels: { readonly heat: ReactNode; readonly light: ReactNode };
}) {
  const measure = useQuantity();
  const { advance, playing } = useTimeline(0, PLAY_SECONDS);
  const [hours, setHours] = useState(0);

  useFrame((_, delta) => {
    const shown = advance(delta);
    const fresh = !playing && shown >= PLAY_SECONDS;
    const tenths =
      Math.round(((fresh ? 0 : shown) / PLAY_SECONDS) * (RUN_TIME / 360)) / 10;
    if (tenths !== hours) {
      setHours(tenths);
    }
  });

  const flat = hours >= RUN_TIME / 3600;
  const light = flat ? 0 : brightnessOf(lightPower(bulb));
  const heat = flat ? 0 : heatPower(bulb) / INPUT_POWER;
  const left = BATTERY_ENERGY * Math.max(1 - (hours * 3600) / RUN_TIME, 0);
  const spot = beamRadius(THROW) * 2.4;

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[-0.5, 0.32, 0.72]}
        cameraTarget={[0.02, 0.13, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <group position={[TAIL, AXIS, 0]}>
          <Flashlight bulb={bulb} light={light} reach={THROW} />
        </group>
        <Stand
          at={STAND}
          height={0.3}
          holds={[{ at: [STAND[0], AXIS, 0], lies: "level", radius: 0.0158 }]}
        />
        <group position={[SCREEN_X, 0, 0]}>
          <Easel height={AXIS} tall={SCREEN.tall} wide={SCREEN.wide}>
            {light > 0 ? (
              <Glow
                color={
                  bulb === "led"
                    ? ENERGY_COLORS.ledGlow
                    : ENERGY_COLORS.filamentGlow
                }
                size={spot}
                strength={0.25 + 0.75 * light}
              />
            ) : null}
          </Easel>
        </group>
        <group position={[TAIL + 0.17, AXIS + 0.026, 0]}>
          <Plume
            color={READING_COLORS.heat}
            density={() => heat * 0.35}
            drift={0.01}
            height={0.12}
            life={1.8}
            mouth={0.025}
            top={0.07}
          />
        </group>
        <Reading
          color={READING_COLORS.heat}
          position={[TAIL + 0.2, AXIS + 0.1, 0]}
        >
          {labels.heat}{" "}
          <InlineMath math={measure(heat * INPUT_POWER, "\\text{ W}", 2)} />
        </Reading>
        <Reading
          color={READING_COLORS.light}
          position={[SCREEN_X - 0.3, AXIS - 0.075, 0.04]}
        >
          {labels.light}{" "}
          <InlineMath
            math={measure(flat ? 0 : lightPower(bulb), "\\text{ W}", 2)}
          />
        </Reading>
        <Reading
          color={READING_COLORS.cells}
          position={[TAIL, AXIS - 0.06, 0.03]}
        >
          <span className="flex flex-col">
            <InlineMath math={`t=${measure(hours, "\\text{ h}", 1)}`} />
            <InlineMath math={`E=${measure(left, "\\text{ J}", 0)}`} />
          </span>
        </Reading>
      </CameraBounds>
    </group>
  );
}
