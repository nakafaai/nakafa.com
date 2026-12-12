import { useFrame } from "@react-three/fiber";
import type { Fill } from "@repo/design-system/components/contents/physics/renewable-energy/kettle/heating";
import {
  BOILING_POINT,
  boilTime,
  ELEMENT_POWER,
  FILL_MASS,
  START_TEMPERATURE,
  TEMPERATURE_RISE,
  waterTemperature,
} from "@repo/design-system/components/contents/physics/renewable-energy/kettle/heating";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  boilOf,
  FLOOR,
} from "@repo/design-system/components/three/apparatus/jug";
import { Kettle } from "@repo/design-system/components/three/apparatus/kettle";
import { Lead } from "@repo/design-system/components/three/apparatus/lead";
import {
  METER_POSTS,
  Meter,
} from "@repo/design-system/components/three/apparatus/meter";
import { Stand } from "@repo/design-system/components/three/apparatus/stand";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ReadingPlate } from "@repo/design-system/components/three/energy/plate";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useState } from "react";

/** How many wall seconds the heating plays in, sped up from minutes. */
const PLAY_SECONDS = 7;

/** Where the temperature probe stands in the jug: its tip a centimetre over the plate, toward the spout. */
const PROBE = [0.026, FLOOR + 0.01, 0] as const;

/** How high the probe's steel sheath reaches, above the clamp that holds it, and how thick it is. */
const PROBE_TOP = 0.36;
const PROBE_RADIUS = 0.003;

/**
 * The dial thermometer the probe reads into: a bench meter at demonstration
 * size on the bench in front of the stand, its scale from 0 to 100 °C.
 */
const DIAL = { at: [0.2, 0, 0.07], size: 1.4 } as const;

/** The dial's scale, in degrees Celsius. */
const DIAL_SCALE = { from: 0, major: 20, minor: 5, to: 100 } as const;

/** Where the probe's lead plugs into the dial. */
const DIAL_POST = [
  DIAL.at[0] + METER_POSTS[0][0] * DIAL.size,
  DIAL.at[1] + METER_POSTS[0][1] * DIAL.size,
  DIAL.at[2] + METER_POSTS[0][2] * DIAL.size,
] as const;

/**
 * Where the retort stand that holds the thermometer stands on the bench, as
 * x and z: beside the kettle, far enough out that its base, which reaches
 * toward the thermometer, stops clear of the power base, and its rod leaves
 * room for the readings between it and the thermometer.
 */
const STAND = [0.34, -0.12] as const;

/** The kettle, the thermometer and the stand, framed at every width. */
const FRAME = {
  x: { max: 0.36, min: -0.11 },
  y: { max: 0.4, min: 0 },
  z: { max: 0.14, min: -0.16 },
} as const;

/** What the scene reads on every frame: the water's temperature and the element's work so far. */
function useHeating(fill: Fill) {
  const duration = boilTime(fill);
  const { advance, playing } = useTimeline(0, PLAY_SECONDS);
  const [heated, setHeated] = useState(duration);
  const [now] = useState(() => ({ seconds: duration }));

  useFrame((_, delta) => {
    now.seconds = (advance(delta) / PLAY_SECONDS) * duration;
    const shown = Math.round(now.seconds);
    if (shown !== Math.round(heated)) {
      setHeated(shown);
    }
  });

  const celsius = () => waterTemperature(fill, now.seconds);
  return {
    boil: () => boilOf((celsius() - START_TEMPERATURE) / TEMPERATURE_RISE),
    heated,
    on: heated < duration,
    playing,
  };
}

/**
 * A 2100 W glass kettle on the bench with a temperature probe held in its
 * water by a retort stand and wired to a dial thermometer whose needle
 * climbs to 100 °C. While the card plays the heating runs sped up from
 * minutes to seconds: the element delivers P t, the water warms at the rate
 * it arrives, bubbles grow on the plate and the water boils and steams at
 * 100 °C, when the kettle switches itself off.
 *
 * @param fill - How much water the kettle holds
 */
export function KettleScene({ fill }: { readonly fill: Fill }) {
  const measure = useQuantity();
  const heating = useHeating(fill);
  const celsius = Math.min(
    waterTemperature(fill, heating.heated),
    BOILING_POINT
  );

  return (
    <group>
      <SimulationTicker running={heating.playing} />
      <CameraControls
        cameraPosition={[0.22, 0.34, 0.86]}
        cameraTarget={[0.06, 0.19, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <Kettle boil={heating.boil} mass={FILL_MASS[fill]} on={heating.on} />
        <mesh castShadow position={PROBE}>
          <Sweep
            ends="round"
            path={[
              [0, 0, 0],
              [0, PROBE_TOP - PROBE[1], 0],
            ]}
            radius={PROBE_RADIUS}
          />
          <Matter finish="brushed" of="steel" />
        </mesh>
        <Lead
          color={LABWARE_COLORS.leadBlack}
          ends={["bare", "plug"]}
          from={[PROBE[0], PROBE_TOP, PROBE[2]]}
          lift={0.03}
          to={DIAL_POST}
        />
        <group position={DIAL.at} scale={DIAL.size}>
          <Meter reading={celsius} scale={DIAL_SCALE} unit="°C" />
        </group>
        <Stand
          at={STAND}
          height={0.44}
          holds={[{ at: [PROBE[0], 0.33, PROBE[2]], radius: PROBE_RADIUS }]}
        />
        <ReadingPlate fontSize={0.016} position={[PROBE[0] + 0.03, 0.38, 0]}>
          <InlineMath math={`T=${measure(celsius, "^\\circ\\text{C}", 0)}`} />
        </ReadingPlate>
        <ReadingPlate fontSize={0.016} position={[PROBE[0] + 0.03, 0.285, 0]}>
          <InlineMath
            math={`E=Pt=${measure((ELEMENT_POWER * heating.heated) / 1000, "\\text{ kJ}", 0)}`}
          />
        </ReadingPlate>
      </CameraBounds>
    </group>
  );
}
