import { useFrame } from "@react-three/fiber";
import { BENCH_LABEL_OUTLINE } from "@repo/design-system/components/contents/chemistry/label";
import type { Fuel } from "@repo/design-system/components/contents/physics/renewable-energy/carbon/combustion";
import {
  carbonMass,
  dioxideMass,
  dioxideVolume,
  FUEL_MASS,
  oxygenTaken,
} from "@repo/design-system/components/contents/physics/renewable-energy/carbon/combustion";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Bars } from "@repo/design-system/components/three/energy/bars";
import { BurnRig } from "@repo/design-system/components/three/energy/burn";
import {
  BAG_AT,
  bagRadius,
  DISH,
  DUCT,
} from "@repo/design-system/components/three/energy/hood";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useRef, useState } from "react";
import type { Group } from "three";

/** The colours of the three masses: the fuel's carbon, the oxygen from the air, the carbon dioxide. */
export const MASS_COLORS = {
  carbon: getColor("SLATE", 600),
  dioxide: PLOT_COLORS.violet,
  oxygen: PLOT_COLORS.teal,
} as const;

/** How many wall seconds the burn plays in. */
const BURN_SECONDS = 6;

/** What burns in the dish for each fuel the lesson offers. */
const STOCK = {
  coal: "coal",
  diesel: "oil",
  methane: "gas",
} as const satisfies Record<Fuel, string>;

/** Where the columns of mass stand on the floor, right of the bag, and how far apart. */
const COLUMNS = { at: 1.5, pitch: 0.2 } as const;

/** How tall one kilogram stands in the columns, in metres. */
const KILOGRAM = 0.3;

/** The rig, the bag at its fullest and the columns with their labels, framed at every width. */
const FRAME = {
  x: { max: COLUMNS.at + COLUMNS.pitch + 0.9, min: DISH.at - 0.25 },
  y: { max: DUCT.across + 0.08, min: 0 },
  z: { max: 0.75, min: -0.75 },
} as const;

/** A label on the floor of the lab: light ink on a dark halo, reading away from `anchor`. */
function Reading({
  anchor,
  children,
  position,
}: {
  readonly anchor: "center" | "left";
  readonly children: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX={anchor}
      color={getColor("WHITE")}
      fontSize={0.06}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={BENCH_LABEL_OUTLINE * 6}
      position={position}
    >
      <InlineMath math={children} />
    </ThreeLabel>
  );
}

/**
 * 1 kg of coal, diesel or methane burns in a fire dish under a glass hood,
 * and a duct carries its gas into a rubber bag on the floor, all at their
 * real size. While the card plays the fuel goes, the bag swells to the
 * cubic metre and more of carbon dioxide it makes, and two columns grow
 * beside it: the carbon dioxide, and the fuel's carbon with the oxygen it
 * took from the air stacked on it, equal in height and both well over the
 * dashed line of the 1 kg that burned.
 *
 * @param fuel - What burns
 */
export function CarbonScene({ fuel }: { readonly fuel: Fuel }) {
  const measure = useQuantity();
  const { advance, playing } = useTimeline(0, BURN_SECONDS);
  const [now] = useState(() => ({ share: 1 }));
  const grow = useRef<Group>(null);
  const carbon = carbonMass(fuel);
  const oxygen = oxygenTaken(fuel);
  const dioxide = dioxideMass(fuel);
  const right = COLUMNS.at + COLUMNS.pitch * 1.5;

  useFrame((_, delta) => {
    now.share = advance(delta) / BURN_SECONDS;
    grow.current?.scale.set(1, Math.max(now.share, 0.001), 1);
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.9, 1.5, 4.6]}
        cameraTarget={[0.62, 0.95, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <BurnRig
          bag={MASS_COLORS.dioxide}
          burnt={() => now.share}
          fuel={STOCK[fuel]}
          full={bagRadius(dioxideVolume(fuel))}
        />
        <group position={[COLUMNS.at, 0, 0]} ref={grow}>
          <Bars
            columns={[
              { color: MASS_COLORS.dioxide, value: dioxide },
              { color: MASS_COLORS.carbon, value: carbon },
              {
                color: MASS_COLORS.oxygen,
                from: carbon,
                slot: 1,
                value: oxygen,
              },
            ]}
            pitch={COLUMNS.pitch}
            scale={KILOGRAM}
          />
        </group>
        <GuideLine
          color={getColor("WHITE")}
          dashed
          dashSize={0.04}
          gapSize={0.03}
          points={[
            [COLUMNS.at - COLUMNS.pitch * 0.5, FUEL_MASS * KILOGRAM, 0],
            [right, FUEL_MASS * KILOGRAM, 0],
          ]}
        />
        <Reading
          anchor="left"
          position={[right + 0.03, FUEL_MASS * KILOGRAM, 0]}
        >
          {`m_{\\text{fuel}}=${measure(FUEL_MASS, "\\text{ kg}", 0)}`}
        </Reading>
        <Reading
          anchor="left"
          position={[right + 0.03, (carbon * KILOGRAM) / 2 - 0.02, 0]}
        >
          {`m_{\\text{C}}=${measure(carbon, "\\text{ kg}", 2)}`}
        </Reading>
        <Reading
          anchor="left"
          position={[right + 0.03, (carbon + oxygen / 2) * KILOGRAM, 0]}
        >
          {`m_{\\text{O}_2}=${measure(oxygen, "\\text{ kg}", 2)}`}
        </Reading>
        <Reading
          anchor="center"
          position={[COLUMNS.at, dioxide * KILOGRAM + 0.1, 0]}
        >
          {`m_{\\text{CO}_2}=${measure(dioxide, "\\text{ kg}", 2)}`}
        </Reading>
        <Reading anchor="left" position={[BAG_AT + 0.09, DUCT.drop - 0.12, 0]}>
          {`V=${measure(dioxideVolume(fuel), "\\text{ m}^3", 2)}`}
        </Reading>
      </CameraBounds>
    </group>
  );
}
