import { useFrame } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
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
import { Stand } from "@repo/design-system/components/three/apparatus/stand";
import { Thermometer } from "@repo/design-system/components/three/apparatus/thermometer";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useState } from "react";

/** How many wall seconds the heating plays in, sped up from minutes. */
const PLAY_SECONDS = 7;

/** Where the thermometer stands in the jug: its bulb a centimetre over the plate, toward the spout. */
const PROBE = [0.032, FLOOR + 0.01, 0] as const;

/**
 * Where the retort stand that holds the thermometer stands on the bench, as
 * x and z: beside the kettle, far enough out that its base, which reaches
 * toward the thermometer, stops clear of the power base, and its rod leaves
 * room for the readings between it and the thermometer.
 */
const STAND = [0.34, -0.12] as const;

/** The kettle, the thermometer and the stand, framed at every width. */
const FRAME = {
  x: { max: 0.36, min: -0.13 },
  y: { max: 0.4, min: 0 },
  z: { max: 0.1, min: -0.16 },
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
    celsius,
    heated,
    on: heated < duration,
    playing,
  };
}

/**
 * A 2100 W glass kettle on the bench with a thermometer held in its water
 * by a retort stand. While the card plays the heating runs sped up from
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
        <group position={PROBE}>
          <Thermometer celsius={heating.celsius} />
        </group>
        <Stand
          at={STAND}
          height={0.44}
          holds={[{ at: [PROBE[0], 0.33, PROBE[2]], radius: 0.0036 }]}
        />
        <ThreeLabel
          anchorX="left"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[PROBE[0] + 0.03, 0.38, 0]}
        >
          <InlineMath math={`T=${measure(celsius, "^\\circ\\text{C}", 0)}`} />
        </ThreeLabel>
        <ThreeLabel
          anchorX="left"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[PROBE[0] + 0.03, 0.285, 0]}
        >
          <InlineMath
            math={`E=Pt=${measure((ELEMENT_POWER * heating.heated) / 1000, "\\text{ kJ}", 0)}`}
          />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
