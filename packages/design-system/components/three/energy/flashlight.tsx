import { fadePixels } from "@repo/design-system/components/three/energy/fade";
import {
  beamCone,
  CELL,
  CELL_LONG,
  CELLS_FROM,
  CUTAWAY,
  FOCUS,
  LENS,
  REFLECTOR,
  SHELL,
  SHELL_WALL,
  TAIL,
} from "@repo/design-system/components/three/energy/torch";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { PrintSleeve } from "@repo/design-system/components/three/print/layer";
import { words } from "@repo/design-system/components/three/print/sheet";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { TORCH_COLORS } from "@repo/design-system/lib/material/torch";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { AdditiveBlending, DataTexture, DoubleSide, LinearFilter } from "three";

/** How many steps the beam's fade along its length is painted in. */
const FADE = 64;

/** The jacket printed round each cell: its words run along the cell. */
const JACKET = {
  height: 0.04,
  marks: [
    words({
      at: [0, 0],
      ink: TORCH_COLORS.jacketInk,
      size: 0.006,
      text: "AA 1.5 V",
      turn: Math.PI / 2,
    }),
  ],
  width: 0.02,
} as const;

/** The bulbs a flashlight can hold. */
type Bulb = "filament" | "led";

/** The colour of each bulb's light: a filament's warm, an LED's cool white. */
const TINT: Record<Bulb, string> = {
  filament: ENERGY_COLORS.filamentGlow,
  led: ENERGY_COLORS.ledGlow,
};

/** The bulb at the reflector's focus: a filament's coil in its glass, or an LED's die under its lens. */
function Lamp({ bulb, lit }: { readonly bulb: Bulb; readonly lit: number }) {
  if (bulb === "led") {
    return (
      <mesh>
        <Turn
          profile={[
            [0, FOCUS - 0.0016],
            [0.003, FOCUS - 0.0016],
            [0.003, FOCUS],
            [0.0018, FOCUS + 0.0012],
            [0, FOCUS + 0.0014],
          ]}
        />
        <Matter color={TINT.led} glow={lit * 2.4} of="light" />
      </mesh>
    );
  }
  return (
    <group>
      <mesh>
        <Sweep
          path={{
            from: [0, FOCUS - 0.0022, 0],
            kind: "helix",
            radius: 0.0007,
            to: [0, FOCUS + 0.0022, 0],
            turns: 7,
          }}
          radius={0.000_22}
        />
        <Matter glow={lit} of="tungsten" />
      </mesh>
      <mesh renderOrder={2}>
        <Turn
          profile={[
            [0, FOCUS - 0.006],
            [0.0032, FOCUS - 0.005],
            [0.0042, FOCUS + 0.0005],
            [0.0032, FOCUS + 0.0045],
            [0, FOCUS + 0.0056],
          ]}
        />
        <Matter of="glass" />
      </mesh>
    </group>
  );
}

/**
 * A two-cell AA flashlight in cutaway, its tail on the origin and its lens
 * along +x: a gunmetal anodised barrel and head opened on the side toward
 * +z to show two printed AA cells in series and the bulb at the focus of a
 * polished reflector, and its beam spreading through the air as far as
 * `reach` in front of the lens. A `filament` bulb's coil glows warm and its
 * light is weak and warm; an `led` shines cool white. `light` is how bright
 * the beam looks, from 0 for a flat battery to 1.
 *
 * @example
 * <Flashlight bulb="led" light={1} reach={0.6} />
 *
 * @param bulb - The bulb in the head
 * @param light - How bright the beam looks, from 0 to 1
 * @param reach - How far the beam reaches in front of the lens, to what it lands on
 */
export function Flashlight({
  bulb,
  light,
  reach,
}: {
  readonly bulb: Bulb;
  readonly light: number;
  readonly reach: number;
}) {
  const cone = useMemo(() => beamCone(reach), [reach]);
  const fade = useMemo(() => {
    const texture = new DataTexture(fadePixels(FADE, 1.6), 1, FADE);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.repeat.set(1, 1 / Math.hypot(reach, cone[1][0] - cone[0][0]));
    texture.needsUpdate = true;
    return texture;
  }, [cone, reach]);
  useEffect(() => () => fade.dispose(), [fade]);

  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <mesh castShadow>
        <Turn profile={TAIL} />
        <Matter color={TORCH_COLORS.shell} of="rubber" />
      </mesh>
      <mesh castShadow receiveShadow>
        <Turn arc={CUTAWAY} profile={SHELL} wall={SHELL_WALL} />
        <Matter color={TORCH_COLORS.shell} of="anodised" side={DoubleSide} />
      </mesh>
      <mesh>
        <Turn arc={CUTAWAY} profile={REFLECTOR} />
        <Matter finish="polished" of="chrome" side={DoubleSide} />
      </mesh>
      <mesh renderOrder={2}>
        <Turn profile={LENS} />
        <Matter of="glass" />
      </mesh>
      {Arr.map([0, 1], (cell) => (
        <group key={cell} position={[0, CELLS_FROM + cell * CELL_LONG, 0]}>
          <mesh castShadow>
            <Turn profile={CELL} />
            <Matter color={TORCH_COLORS.jacket} of="plastic" />
          </mesh>
          <group position={[0, CELL_LONG / 2, 0]}>
            <PrintSleeve radius={CELL[3][0]} sheet={JACKET} stock="ink" />
          </group>
        </group>
      ))}
      <Lamp bulb={bulb} lit={light} />
      {light > 0 ? (
        <group>
          <mesh renderOrder={8}>
            <Turn profile={cone} />
            <meshBasicMaterial
              alphaMap={fade}
              blending={AdditiveBlending}
              color={TINT[bulb]}
              depthWrite={false}
              opacity={0.16 * light}
              side={DoubleSide}
              toneMapped={false}
              transparent
            />
          </mesh>
          <mesh renderOrder={8} scale={[0.55, 1, 0.55]}>
            <Turn profile={cone} />
            <meshBasicMaterial
              alphaMap={fade}
              blending={AdditiveBlending}
              color={TINT[bulb]}
              depthWrite={false}
              opacity={0.2 * light}
              side={DoubleSide}
              toneMapped={false}
              transparent
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
