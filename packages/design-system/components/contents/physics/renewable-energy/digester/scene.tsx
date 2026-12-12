import {
  cookingHours,
  DUNG,
  gasVolume,
} from "@repo/design-system/components/contents/physics/renewable-energy/digester/biogas";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { DigesterModel } from "@repo/design-system/components/three/energy/digester";
import {
  BLOCK,
  DOME,
  STOVE,
} from "@repo/design-system/components/three/energy/dome";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";

/** The model and its kitchen, framed at every width. */
const FRAME = {
  x: { max: BLOCK.right, min: BLOCK.left },
  y: { max: BLOCK.top + 0.16, min: 0 },
  z: { max: 0.02, min: -BLOCK.back },
} as const;

/** A label on the model: light ink on a dark halo, at the model's size. */
function Reading({
  children,
  position,
}: {
  readonly children: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      color={getColor("WHITE")}
      fontSize={0.016}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0024}
      position={position}
    >
      <InlineMath math={children} />
    </ThreeLabel>
  );
}

/**
 * A cutaway teaching model of a household biogas digester on a studio
 * table: the day's dung goes in at the inlet, microbes in the buried dome
 * break it down without oxygen, the biogas gathers under the crown and runs
 * up to the kitchen stove. More dung each day means more bubbles of gas,
 * more biogas under the dome and a taller flame for longer. Labels read the
 * dung going in, the biogas made each day and how long it cooks.
 *
 * @param dung - The dung fed each day, in kilograms
 */
export function DigesterScene({ dung }: { readonly dung: number }) {
  const measure = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const share = (dung - DUNG.min) / (DUNG.max - DUNG.min);

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.04, 0.42, 1.1]}
        cameraTarget={[0.01, 0.17, -0.06]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <DigesterModel
          flame={0.25 + share * 0.75}
          gas={() => 0.2 + share * 0.8}
        />
        <Reading position={[BLOCK.left + 0.08, 0.07, 0.012]}>
          {`m=${measure(dung, "\\text{ kg}", 0)}`}
        </Reading>
        <Reading position={[0, DOME.spring + DOME.radius * 0.62, 0.012]}>
          {`V=${measure(gasVolume(dung), "\\text{ m}^3", 1)}`}
        </Reading>
        <Reading position={[STOVE.x + 0.04, BLOCK.top - 0.05, 0.012]}>
          {`t=${measure(cookingHours(dung), "\\text{ h}", 1)}`}
        </Reading>
      </CameraBounds>
    </group>
  );
}
