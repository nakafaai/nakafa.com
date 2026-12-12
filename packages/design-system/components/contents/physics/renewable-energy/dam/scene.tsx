import {
  HEAD,
  inletSpeed,
  stagePowers,
} from "@repo/design-system/components/contents/physics/renewable-energy/dam/chain";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Bars } from "@repo/design-system/components/three/energy/bars";
import { DamModel } from "@repo/design-system/components/three/energy/dam";
import {
  BOARD,
  CREST,
  DOWNSTREAM,
  HOUSE,
  surfaceAt,
  UPSTREAM,
} from "@repo/design-system/components/three/energy/hydro";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";

/** The colour of each stage of the chain, shared by the columns and the readout. */
export const STAGE_COLORS = {
  electric: PLOT_COLORS.orange,
  kinetic: PLOT_COLORS.teal,
  potential: PLOT_COLORS.amber,
  shaft: PLOT_COLORS.violet,
} as const;

/** Where the head is measured: just upstream of the dam, on the reader's side of the section. */
const GAUGE = [-0.03, 0, BOARD.deep / 2 + 0.01] as const;

/** Where the columns of the chain stand on the table, beside the model's downstream end. */
const COLUMNS = { at: DOWNSTREAM + 0.07, pitch: 0.045 } as const;

/** How tall one megawatt stands in the columns. */
const MEGAWATT = 0.024;

/** The model, its gauge and the columns, framed at every width. */
const FRAME = {
  x: { max: COLUMNS.at + COLUMNS.pitch * 3.6, min: UPSTREAM },
  y: { max: CREST + 0.02, min: 0 },
  z: { max: BOARD.deep / 2, min: -BOARD.deep / 2 },
} as const;

/** A label on the model: light ink on a dark halo, at the model's size, reading away from `anchor`. */
function Reading({
  anchor,
  children,
  position,
}: {
  readonly anchor: "left" | "right";
  readonly children: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX={anchor}
      color={getColor("WHITE")}
      fontSize={0.02}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0018}
      position={position}
    >
      <InlineMath math={children} />
    </ThreeLabel>
  );
}

/**
 * A cutaway teaching model of a hydropower dam on a studio table, with the
 * reservoir held at the chosen head. The head is measured beside the dam
 * from the turbine's level to the reservoir's surface, the speed the water
 * reaches the turbine with is read at the powerhouse, and four columns of
 * coloured acrylic beside the model stand as tall as the power at each
 * stage of the chain: the potential energy released, the kinetic energy at
 * the turbine, the turning shaft and the electricity.
 *
 * @param head - The reservoir's height over the turbine, in metres
 */
export function DamScene({ head }: { readonly head: number }) {
  const measure = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const stages = stagePowers(head);
  const surface = surfaceAt(head);

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.1, 0.3, 0.8]}
        cameraTarget={[0.06, 0.12, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <DamModel head={head} pace={inletSpeed(head) / inletSpeed(HEAD.max)} />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2.5}
          points={[
            [GAUGE[0], HOUSE.turbine, GAUGE[2]],
            [GAUGE[0], surface, GAUGE[2]],
          ]}
        />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2.5}
          points={[
            [GAUGE[0] - 0.012, surface, GAUGE[2]],
            [GAUGE[0] + 0.012, surface, GAUGE[2]],
          ]}
        />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2.5}
          points={[
            [GAUGE[0] - 0.012, HOUSE.turbine, GAUGE[2]],
            [GAUGE[0] + 0.012, HOUSE.turbine, GAUGE[2]],
          ]}
        />
        <Reading
          anchor="right"
          position={[GAUGE[0] - 0.018, (surface + HOUSE.turbine) / 2, GAUGE[2]]}
        >
          {`h=${measure(head, "\\text{ m}", 0)}`}
        </Reading>
        <Reading
          anchor="left"
          position={[
            HOUSE.at - HOUSE.size[0] / 2 - 0.03,
            HOUSE.size[1] + 0.11,
            GAUGE[2],
          ]}
        >
          {`v=${measure(inletSpeed(head), "\\text{ m/s}", 1)}`}
        </Reading>
        <group position={[COLUMNS.at, 0, 0]}>
          <Bars
            columns={[
              { color: STAGE_COLORS.potential, value: stages.potential / 1e6 },
              { color: STAGE_COLORS.kinetic, value: stages.kinetic / 1e6 },
              { color: STAGE_COLORS.shaft, value: stages.shaft / 1e6 },
              { color: STAGE_COLORS.electric, value: stages.electric / 1e6 },
            ]}
            pitch={COLUMNS.pitch}
            scale={MEGAWATT}
          />
        </group>
      </CameraBounds>
    </group>
  );
}
