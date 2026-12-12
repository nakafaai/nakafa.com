import { RoundedBox } from "@react-three/drei";
import type { Plant } from "@repo/design-system/components/contents/physics/renewable-energy/flow/stages";
import {
  INPUT_ENERGY,
  plantFlow,
  usefulEnergy,
} from "@repo/design-system/components/contents/physics/renewable-energy/flow/stages";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Ribbon,
  Source,
} from "@repo/design-system/components/three/energy/ribbon";
import { Sparks } from "@repo/design-system/components/three/energy/sparks";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import type { Vector3 } from "three";

/** The colour of the energy entering each plant, the band that carries it. */
export const PLANT_COLORS = {
  biogas: PLOT_COLORS.violet,
  geothermal: PLOT_COLORS.orange,
  hydro: PLOT_COLORS.teal,
  solar: PLOT_COLORS.amber,
  wind: PLOT_COLORS.slate,
} as const satisfies Record<Plant, string>;

/** The colours of the energy handed to the surroundings and of the useful energy at the end. */
export const FLOW_COLORS = {
  lost: PLOT_COLORS.pink,
  useful: PLOT_COLORS.orange,
} as const;

/** How high the bands' top edge runs, and how deep one joule of energy makes a band. */
const TOP = 0.66;
const JOULE = 0.004;

/** Where the flow starts and ends along x. */
const RUN = { end: 0.62, start: -0.56 } as const;

/** How far the bands reach toward the reader and away. */
const DEPTH = 0.07;

/** How far along the gap to the next machine a loss lands on the floor. */
const LANDING = 0.62;

/** How high the glowing floor the losses pour into stands. */
const POOL = 0.008;

/** The bands, machines, pool and labels, framed at every width. */
const FRAME = {
  x: { max: RUN.end + 0.04, min: RUN.start - 0.14 },
  y: { max: TOP + 0.08, min: 0 },
  z: { max: 0.12, min: -0.12 },
} as const;

/** A label in the dark: light ink on a dark halo, reading away from `anchor`. */
function Reading({
  anchor,
  children,
  position,
}: {
  readonly anchor: "center" | "left" | "right";
  readonly children: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX={anchor}
      color={getColor("WHITE")}
      fontSize={0.022}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0026}
      position={position}
    >
      <InlineMath math={children} />
    </ThreeLabel>
  );
}

/**
 * The chain of a power plant as a sculpture of light on a dark stage: 100 J
 * leaves a glowing source on the left as a band of acrylic as deep as the
 * energy it carries, every machine in the chain passes part of it on, and
 * the rest bends down into a glowing floor of heat, sound and vibration.
 * The band that reaches the right end is the useful electricity, and every
 * loss and that band together always make the 100 J that went in. Sparks
 * of light ride the flow while the card plays.
 *
 * @param plant - The plant whose chain is built
 */
export function FlowScene({ plant }: { readonly plant: Plant }) {
  const measure = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const [useful, stages] = plantFlow(plant);
  const gap = (RUN.end - RUN.start) / (stages.length + 1);
  const color = PLANT_COLORS[plant];
  const machineAt = (index: number) => RUN.start + gap * (index + 1);
  const carried = Arr.append(
    Arr.map(stages, (stage) => stage.entering),
    usefulEnergy(plant)
  );

  const place = (out: Vector3, share: number, index: number) => {
    const x = RUN.start + (RUN.end - RUN.start) * share;
    const band = Math.min(Math.floor((x - RUN.start) / gap), stages.length);
    const thick = Option.getOrElse(Arr.get(carried, band), () => 0) * JOULE;
    out.set(
      x,
      TOP - (((index * 0.37) % 1) * 0.8 + 0.1) * thick,
      (((index * 0.61) % 1) - 0.5) * DEPTH * 0.7
    );
  };

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.25, 0.55, 1.35]}
        cameraTarget={[0.03, 0.33, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <group
          position={[RUN.start - 0.06, TOP - (INPUT_ENERGY * JOULE) / 2, 0]}
        >
          <Source color={color} radius={0.05} />
        </group>
        {Arr.map(stages, (stage, index) => {
          const x = machineAt(index);
          const before = machineAt(index - 1);
          return (
            <group key={`${plant}:${x}`}>
              <Ribbon
                color={color}
                depth={DEPTH}
                from={[before, TOP]}
                thick={stage.entering * JOULE}
                to={[x, TOP]}
              />
              <Ribbon
                color={FLOW_COLORS.lost}
                depth={DEPTH * 0.9}
                from={[x, TOP - stage.kept * JOULE]}
                thick={stage.lost * JOULE}
                to={[x + gap * LANDING, POOL + stage.lost * JOULE]}
              />
              <RoundedBox
                args={[0.03, stage.entering * JOULE + 0.05, DEPTH + 0.05]}
                castShadow
                position={[x, TOP - (stage.entering * JOULE) / 2, 0]}
                radius={0.006}
                receiveShadow
                smoothness={3}
              >
                <Matter finish="brushed" of="steel" />
              </RoundedBox>
              <Reading
                anchor="left"
                position={[
                  x + gap * LANDING + 0.012,
                  POOL + stage.lost * JOULE + 0.03,
                  0,
                ]}
              >
                {measure(stage.lost, "\\text{ J}", 1)}
              </Reading>
            </group>
          );
        })}
        <Ribbon
          color={FLOW_COLORS.useful}
          depth={DEPTH}
          from={[machineAt(stages.length - 1), TOP]}
          thick={useful * JOULE}
          to={[RUN.end, TOP]}
        />
        <RoundedBox
          args={[RUN.end - RUN.start, POOL, 0.24]}
          position={[(RUN.start + RUN.end) / 2 + gap / 2, POOL / 2, 0]}
          radius={POOL / 2}
          receiveShadow
          smoothness={2}
        >
          <Matter color={FLOW_COLORS.lost} glow={0.25} of="plastic" />
        </RoundedBox>
        <Sparks
          color={getColor("WHITE")}
          count={16}
          pace={0.14}
          place={place}
          size={0.004}
        />
        <Reading anchor="center" position={[RUN.start - 0.06, TOP + 0.04, 0]}>
          {measure(INPUT_ENERGY, "\\text{ J}", 0)}
        </Reading>
        <Reading anchor="right" position={[RUN.end, TOP + 0.03, 0]}>
          {measure(useful, "\\text{ J}", 1)}
        </Reading>
      </CameraBounds>
    </group>
  );
}
