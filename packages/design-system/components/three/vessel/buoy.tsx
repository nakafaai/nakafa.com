import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  heaveAt,
  rollAt,
} from "@repo/design-system/components/three/vehicle/motion";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/**
 * A moored weather buoy at real size, in metres, with its origin where its
 * axis meets the calm water's surface: a discus hull 1.8 m across that
 * floats a third out of the water, its dark fender band at the waterline,
 * the instrument housing on its deck, a mast with its lantern, and at the
 * masthead the cup anemometer that measures the wind.
 */
const HULL = [
  [0, -0.52],
  [0.46, -0.5],
  [0.78, -0.34],
  [0.88, -0.06],
  [0.88, 0.2],
  [0.8, 0.31],
  [0.5, 0.35],
  [0, 0.36],
] as const;

/** The rubbing band round the hull at the waterline. */
const BAND = [
  [0.86, -0.04],
  [0.93, -0.02],
  [0.95, 0.06],
  [0.93, 0.14],
  [0.86, 0.16],
] as const;

/** The instrument housing on the deck. */
const HOUSING = [
  [0, 0.34],
  [0.34, 0.34],
  [0.33, 0.6],
  [0.28, 0.66],
  [0, 0.67],
] as const;

/** The mast, tapering from the housing to the lantern. */
const MAST = [
  [0, 0.64],
  [0.07, 0.64],
  [0.045, 2.36],
  [0, 2.37],
] as const;

/** The lantern's lens. */
const LANTERN = [
  [0, 2.34],
  [0.1, 2.34],
  [0.115, 2.43],
  [0.1, 2.54],
  [0, 2.56],
] as const;

/** The anemometer's spindle, from the lantern's cap to the hub. */
const SPINDLE = [
  [0, 2.55],
  [0.018, 2.55],
  [0.014, 2.8],
  [0.03, 2.81],
  [0.03, 2.86],
  [0, 2.87],
] as const;

/** One anemometer cup: a hemispherical shell opening along its local +z. */
const CUP = [
  [0, -0.045],
  [0.026, -0.038],
  [0.042, -0.018],
  [0.046, 0],
  [0.042, 0.002],
  [0.024, -0.018],
  [0, -0.026],
] as const;

/** The height of the anemometer's cups above the water, where the wind is measured, in metres. */
export const BUOY_MASTHEAD = 2.84;

/** How far each cup's middle stands from the spindle, in metres. */
const ARM = 0.17;

/** The turns of the anemometer's three arms about its spindle, in radians. */
const ARMS = Arr.makeBy(3, (index) => (index * 2 * Math.PI) / 3);

/** One arm: a thin rod from the hub out to its cup. */
const ROD = [
  [0, BUOY_MASTHEAD, 0],
  [ARM, BUOY_MASTHEAD, 0],
] as const;

/**
 * How fast a cup anemometer turns, as the ratio of its cups' speed to the
 * wind's: a three-cup rotor runs at about a third of the wind.
 */
const CUP_FACTOR = 0.33;

/**
 * A moored weather buoy riding a calm sea: its yellow discus hull, the dark
 * fender band at the waterline, the instrument housing, the mast with its
 * lantern glowing amber, and the cup anemometer at the masthead, which turns
 * with the wind it measures. While its card plays the hull heaves and rolls
 * on the ripples. It stands with its waterline on its origin, so a lab sets
 * it on the sea's level.
 *
 * @param wind - The wind speed at the masthead, in metres per second
 * @param phase - Where on the ripples this buoy rides, in seconds, so
 * buoys side by side do not bob as one
 */
export function Buoy({
  phase = 0,
  wind,
}: {
  readonly phase?: number;
  readonly wind: number;
}) {
  const body = useRef<Group>(null);
  const rotor = useRef<Group>(null);
  const time = useRef(phase);
  const playing = useVisualScene((card) => card.playing, false);

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    const step = simulationStep(delta);
    time.current += step;
    body.current?.position.set(0, heaveAt(time.current, 2.2), 0);
    body.current?.rotation.set(
      rollAt(time.current, 1.6),
      0,
      rollAt(time.current + 2.1, 1.6)
    );
    rotor.current?.rotateY((step * wind * CUP_FACTOR) / ARM);
  });

  return (
    <group ref={body}>
      <mesh castShadow receiveShadow>
        <Turn profile={HULL} />
        <Matter color={MARINE_COLORS.float} of="enamel" />
      </mesh>
      <mesh castShadow>
        <Turn profile={BAND} />
        <Matter color={MARINE_COLORS.band} of="rubber" />
      </mesh>
      <mesh castShadow receiveShadow>
        <Turn profile={HOUSING} />
        <Matter color={MARINE_COLORS.housing} of="enamel" />
      </mesh>
      <mesh castShadow>
        <Turn profile={MAST} />
        <Matter of="aluminium" />
      </mesh>
      <mesh>
        <Turn profile={LANTERN} />
        <Matter color={MARINE_COLORS.lantern} glow={0.8} of="light" />
      </mesh>
      <mesh castShadow>
        <Turn profile={SPINDLE} />
        <Matter of="steel" />
      </mesh>
      <group ref={rotor}>
        {Arr.map(ARMS, (turn) => (
          <group key={turn} rotation={[0, turn, 0]}>
            <mesh castShadow>
              <Sweep path={ROD} radius={0.007} />
              <Matter of="steel" />
            </mesh>
            <mesh castShadow position={ROD[1]} rotation={[Math.PI / 2, 0, 0]}>
              <Turn profile={CUP} />
              <Matter color={MARINE_COLORS.cup} of="plastic" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
