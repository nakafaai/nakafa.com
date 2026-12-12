import { useFrame } from "@react-three/fiber";
import type { Motor } from "@repo/design-system/components/contents/physics/renewable-energy/hoist/lift";
import {
  CRATE_WEIGHT,
  crateHeight,
  LIFT_HEIGHT,
  liftTime,
} from "@repo/design-system/components/contents/physics/renewable-energy/hoist/lift";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Crate, SLING } from "@repo/design-system/components/three/site/crate";
import { Hoist } from "@repo/design-system/components/three/site/hoist";
import { Scaffold } from "@repo/design-system/components/three/site/scaffold";
import {
  BAY,
  HEAD,
  TUBE,
} from "@repo/design-system/components/three/site/tower";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useRef, useState } from "react";
import type { Group } from "three";

/** The crate's side, in metres, as the crate part draws it. */
const CRATE = 0.46;

/** Where the rope hangs: clear of the tower's open +x side, over the middle of its depth. */
const ROPE = [BAY.wide + 0.42, 0, BAY.deep / 2] as const;

/** How high the rope leaves the hoist's drum, under its arm on the head ring. */
const DRUM = LIFT_HEIGHT + HEAD - 0.16;

/** Where the height scale stands, beside the crate's path. */
const SCALE_X = ROPE[0] + CRATE / 2 + 0.28;

/** A tick of the height scale at every metre, from the ground to the deck. */
const TICKS = Arr.map(
  Arr.range(0, LIFT_HEIGHT),
  (metre) =>
    [
      [SCALE_X - 0.1, metre, ROPE[2]],
      [SCALE_X + 0.1, metre, ROPE[2]],
    ] as const
);

/** The tower, the hoist, the crate's path, its scale and the reading beside it, framed at every width. */
const FRAME = {
  x: { max: SCALE_X + 1.3, min: -TUBE },
  y: { max: LIFT_HEIGHT + HEAD + 0.3, min: 0 },
  z: { max: BAY.deep + TUBE, min: -TUBE },
} as const;

/** The crate's height and the energy it has gained, as a label beside it reads them. */
function Reading({ height }: { readonly height: number }) {
  const measure = useQuantity();

  return (
    <ThreeLabel
      anchorX="left"
      color={getColor("WHITE")}
      fontSize={0.2}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.012}
      position={[0.22, 0, 0]}
    >
      <span className="flex flex-col gap-1">
        <InlineMath math={`h=${measure(height, "\\text{ m}", 1)}`} />
        <InlineMath
          math={`E=Fh=${measure(CRATE_WEIGHT * height, "\\text{ J}", 0)}`}
        />
      </span>
    </ThreeLabel>
  );
}

/**
 * A scaffold tower on a building site with an electric hoist hung from an
 * arm on its head ring. While the card plays the hoist winds its rope at the
 * speed the motor's power allows, P / F, and the 20 kg crate rises past a
 * scale marked every metre to the deck 5 m up, where it rests before the
 * run starts again. Beside it a label reads its height and the energy it
 * has gained so far, its weight times that height.
 *
 * @param motor - The motor the hoist runs on
 */
export function HoistScene({ motor }: { readonly motor: Motor }) {
  const duration = liftTime(motor);
  const { advance, playing } = useTimeline(0, duration);
  const crate = useRef<Group>(null);
  const label = useRef<Group>(null);
  const [now] = useState(() => ({ height: LIFT_HEIGHT }));
  const [shown, setShown] = useState(LIFT_HEIGHT);

  useFrame((_, delta) => {
    now.height = crateHeight(motor, advance(delta));
    crate.current?.position.setY(now.height);
    label.current?.position.setY(now.height + CRATE / 2);
    const tenths = Math.round(now.height * 10) / 10;
    if (tenths !== shown) {
      setShown(tenths);
    }
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[6.4, 4.2, 10.5]}
        cameraTarget={[1.4, 3.1, 0.65]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <Scaffold deck={LIFT_HEIGHT} />
        <group position={[ROPE[0], DRUM, ROPE[2]]}>
          <Hoist
            drop={() => DRUM - now.height - CRATE - SLING}
            reach={ROPE[0] + TUBE}
          />
        </group>
        <group position={[ROPE[0], LIFT_HEIGHT, ROPE[2]]} ref={crate}>
          <Crate stencil="20 kg" />
        </group>
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2.5}
          points={[
            [SCALE_X, 0, ROPE[2]],
            [SCALE_X, LIFT_HEIGHT, ROPE[2]],
          ]}
        />
        {Arr.map(TICKS, (tick) => (
          <GuideLine
            color={PLOT_COLORS.fuchsia}
            key={tick[0][1]}
            lineWidth={2.5}
            points={tick}
          />
        ))}
        <group
          position={[SCALE_X, LIFT_HEIGHT + CRATE / 2, ROPE[2]]}
          ref={label}
        >
          <Reading height={shown} />
        </group>
      </CameraBounds>
    </group>
  );
}
