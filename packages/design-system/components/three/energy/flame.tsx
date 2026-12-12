import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { fadePixels } from "@repo/design-system/components/three/energy/fade";
import { Turn } from "@repo/design-system/components/three/form/part";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { Array as Arr } from "effect";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { AdditiveBlending, DataTexture, DoubleSide, LinearFilter } from "three";

/** How many steps the fade toward a flame's tip is painted in. */
const FADE = 48;

/** A tongue of flame one unit tall and one unit wide, from its root on the burner to its tip. */
const TONGUE = [
  [0.18, 0],
  [0.5, 0.08],
  [0.5, 0.3],
  [0.36, 0.58],
  [0.15, 0.86],
  [0, 1],
] as const;

/** The bright inner cone of a blue gas flame, as a share of its tongue. */
const CORE = [
  [0.14, 0],
  [0.3, 0.07],
  [0.26, 0.2],
  [0.1, 0.36],
  [0, 0.42],
] as const;

/** How the inner cone and the outer tongue shine, by colour, in their own light. */
const LAYERS = [
  { opacity: 0.5, outline: TONGUE },
  { opacity: 0.85, outline: CORE },
] as const;

/**
 * One tongue of flame rising from its root on the origin, `tall` high and
 * `wide` across, glowing in its own light: an outer tongue and a bright
 * inner cone that fade toward the tip. A gas burning with its air mixed in
 * burns `blue`; a fuel that burns with too little air, coal or oil, burns a
 * luminous `yellow`. While the card plays it flickers, each tongue to its
 * own `seed`.
 *
 * @param tall - How tall the flame stands
 * @param wide - How wide it is at its widest
 * @param color - The colour of its light
 * @param seed - Where in its flicker it starts, so tongues side by side differ
 */
export function Flame({
  color,
  seed = 0,
  tall,
  wide,
}: {
  readonly color: string;
  readonly seed?: number;
  readonly tall: number;
  readonly wide: number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const tongue = useRef<Group>(null);
  const clock = useRef(seed);
  const fade = useMemo(() => {
    const texture = new DataTexture(fadePixels(FADE, 1.2), 1, FADE);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.repeat.set(1, 1 / 1.25);
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => fade.dispose(), [fade]);

  useFrame((_, delta) => {
    if (playing) {
      clock.current += simulationStep(delta);
    }
    if (tongue.current) {
      const flicker = Math.sin(clock.current * 13 + seed * 5);
      tongue.current.scale.set(
        wide * (1 - flicker * 0.04),
        tall * (1 + flicker * 0.08 + Math.sin(clock.current * 31) * 0.03),
        wide * (1 - flicker * 0.04)
      );
    }
  });

  return (
    <group ref={tongue} scale={[wide, tall, wide]}>
      {Arr.map(LAYERS, (layer) => (
        <mesh key={layer.opacity} renderOrder={9}>
          <Turn profile={layer.outline} />
          <meshBasicMaterial
            alphaMap={fade}
            blending={AdditiveBlending}
            color={color}
            depthWrite={false}
            opacity={layer.opacity}
            side={DoubleSide}
            toneMapped={false}
            transparent
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The ring of flames on a gas burner, standing on the origin: `count`
 * tongues round a circle of `radius`, each leaning a little outward, as a
 * stove's burner head throws them.
 *
 * @param count - How many jets the burner has
 * @param radius - The radius of the circle of jets
 * @param tall - How tall each tongue stands
 * @param color - The colour of the flame's light
 */
export function Burner({
  color,
  count,
  radius,
  tall,
}: {
  readonly color: string;
  readonly count: number;
  readonly radius: number;
  readonly tall: number;
}) {
  return (
    <group>
      {Arr.makeBy(count, (jet) => {
        const angle = (jet / count) * Math.PI * 2;
        return (
          <group
            key={jet}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            rotation={[Math.sin(angle) * 0.35, 0, -Math.cos(angle) * 0.35]}
          >
            <Flame
              color={color}
              seed={jet * 1.7}
              tall={tall}
              wide={radius * 0.55}
            />
          </group>
        );
      })}
    </group>
  );
}
