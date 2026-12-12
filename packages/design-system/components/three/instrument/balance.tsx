import { RoundedBox } from "@react-three/drei";
import { Dial } from "@repo/design-system/components/three/instrument/dial";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { Vector2 } from "three";

/** The body: how wide, tall and deep the cast housing is, in millimetres. */
const BODY = { deep: 120, tall: 104, wide: 168 } as const;

/** The dial: the radius of its face, and how high its middle stands on the front. */
const DIAL = { middle: 54, radius: 40 } as const;

/** The pan: its radius, and how high its floor stands over the body. */
const PAN = { lift: 16, radius: 78 } as const;

/** The pan's profile from its axis outward: a pressed stainless dish with a rolled rim. */
const PAN_PROFILE = [
  new Vector2(0, 0),
  new Vector2(PAN.radius - 12, 0),
  new Vector2(PAN.radius - 5, 1.6),
  new Vector2(PAN.radius - 1.5, 5),
  new Vector2(PAN.radius, 8.4),
  new Vector2(PAN.radius + 1.6, 9.4),
  new Vector2(PAN.radius + 2.4, 8.4),
  new Vector2(PAN.radius + 1.2, 6.6),
  new Vector2(PAN.radius - 3, 3.4),
  new Vector2(PAN.radius - 12, -1.2),
  new Vector2(0, -1.2),
];

/** Where the four rubber feet stand under the body, as signs across and along it. */
const FEET = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;

/** Satin stainless steel. */
function Stainless() {
  return (
    <SurfaceMaterial
      color={INSTRUMENT_COLORS.satinChrome}
      metalness={1}
      repeat={[6, 2]}
      roughness={0.42}
      surface="brushed"
    />
  );
}

/**
 * A top-pan dial balance on the bench, showing `grams`: an enamelled cast
 * housing on rubber feet, a pressed stainless pan on its post, and a dial
 * under a crystal whose printed scale runs from 0 to `full` grams, numbered
 * every `major` and ticked every `minor`. The needle turns to the angle the
 * printed scale gives the load, so the mass can be read off the dial.
 *
 * It is drawn in scene units with the dial toward +z. Its children are what
 * it weighs, placed in millimetres from the middle of the pan's floor.
 *
 * @param grams - The load on the pan, in grams
 * @param full - The load at full scale, in grams
 * @param major - The step between numbered ticks, in grams
 * @param minor - The step between ticks, in grams
 */
export function Balance({
  children,
  full,
  grams,
  major,
  minor,
}: {
  readonly children?: ReactNode;
  readonly full: number;
  readonly grams: number;
  readonly major: number;
  readonly minor: number;
}) {
  return (
    <group scale={MILLIMETRE}>
      {Arr.map(FEET, ([across, along]) => (
        <mesh
          castShadow
          key={`${across} ${along}`}
          position={[
            across * (BODY.wide / 2 - 16),
            2.5,
            along * (BODY.deep / 2 - 16),
          ]}
        >
          <cylinderGeometry args={[7, 8, 5, 24]} />
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.gripPad}
            roughness={0.85}
            surface="rubber"
          />
        </mesh>
      ))}
      <RoundedBox
        args={[BODY.wide, BODY.tall - 5, BODY.deep]}
        castShadow
        position={[0, 5 + (BODY.tall - 5) / 2, 0]}
        radius={9}
        receiveShadow
        smoothness={6}
      >
        <SurfaceMaterial
          coat={0.5}
          color={INSTRUMENT_COLORS.hammertone}
          repeat={[5, 3]}
          roughness={0.5}
          surface="cast"
        />
      </RoundedBox>
      <group position={[0, DIAL.middle, BODY.deep / 2]}>
        <Dial
          load={grams}
          radius={DIAL.radius}
          scale={{ full, major, minor, unit: "g" }}
        />
      </group>
      <mesh castShadow position={[0, BODY.tall + PAN.lift / 2 - 1, 0]}>
        <cylinderGeometry args={[9, 12, PAN.lift, 40]} />
        <Stainless />
      </mesh>
      <group position={[0, BODY.tall + PAN.lift, 0]}>
        <mesh castShadow receiveShadow>
          <latheGeometry args={[PAN_PROFILE, 128]} />
          <Stainless />
        </mesh>
        {children}
      </group>
    </group>
  );
}
