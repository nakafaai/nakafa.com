import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  AIRLINER,
  aerofoilGeometry,
  fuselageGeometry,
} from "@repo/design-system/components/three/vehicle/airframe";
import { AIRCRAFT_COLORS } from "@repo/design-system/lib/material/aircraft";
import { Array as Arr, Record as Rec } from "effect";
import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";

/** The main wing: chords, span from the fuselage's axis, sweep and dihedral of the class. */
const WING = {
  camber: 0.025,
  dihedral: 5.1,
  root: 6.1,
  span: 17,
  sweep: 25,
  thickness: 0.13,
  tip: 1.5,
} as const;

/** The tailplane. */
const TAILPLANE = {
  camber: 0,
  dihedral: 6,
  root: 3.6,
  span: 6.2,
  sweep: 29,
  thickness: 0.1,
  tip: 1.3,
} as const;

/** The fin, standing up from the tail cone. */
const FIN = {
  camber: 0,
  dihedral: 0,
  root: 5.6,
  span: 6.4,
  sweep: 34,
  thickness: 0.11,
  tip: 1.9,
} as const;

/** The pylon that hangs each engine under the wing. */
const PYLON = {
  camber: 0,
  dihedral: 0,
  root: 3.4,
  span: 0.75,
  sweep: 0,
  thickness: 0.16,
  tip: 3,
} as const;

/** Where each part's root quarter chord stands on the airframe, in metres. */
const WING_ROOT = [-1.6, -1.05, 0] as const;
const TAILPLANE_ROOT = [-15.6, 0.95, 0] as const;
const FIN_ROOT = [-14.6, 1.35, 0] as const;

/** Where each engine's axis stands, and its pylon's root on the wing above it. */
const ENGINE_Z = 5.75;
const ENGINE = [-1.5, -1.95, ENGINE_Z] as const;
const PYLON_ROOT = [-2.3, -0.62, ENGINE_Z] as const;

/** An engine's nacelle, turned about its axis: from the exhaust cone to the intake lip, in metres. */
const NACELLE = [
  [0, -2.55],
  [0.36, -2.4],
  [0.66, -2.05],
  [0.82, -1.95],
  [1.02, -0.9],
  [1.06, 0.6],
  [1.0, 1.75],
  [0.9, 1.95],
  [0.8, 1.9],
] as const;

/** The fan behind the intake: a dark disc with its spinner. */
const FAN = [
  [0.8, 1.55],
  [0.3, 1.6],
  [0.14, 1.75],
  [0, 1.85],
] as const;

/** One engine under one wing, hung from its pylon; `side` 1 is the right wing. */
function Engine({ side }: { readonly side: 1 | -1 }) {
  const pylon = useMemo(() => aerofoilGeometry(PYLON, 1), []);
  useEffect(() => () => pylon.dispose(), [pylon]);

  return (
    <group>
      <group position={[ENGINE[0], ENGINE[1], ENGINE[2] * side]}>
        <group rotation={[0, 0, -Math.PI / 2]}>
          <mesh castShadow receiveShadow>
            <Turn profile={NACELLE} />
            <Matter color={AIRCRAFT_COLORS.nacelle} of="paint" />
          </mesh>
          <mesh>
            <Turn profile={FAN} />
            <Matter
              color={AIRCRAFT_COLORS.fan}
              of="anodised"
              side={DoubleSide}
            />
          </mesh>
        </group>
      </group>
      <mesh
        castShadow
        geometry={pylon}
        position={[PYLON_ROOT[0], PYLON_ROOT[1], PYLON_ROOT[2] * side]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <Matter color={AIRCRAFT_COLORS.wing} of="paint" />
      </mesh>
    </group>
  );
}

/**
 * A narrow-body airliner at real size, in metres, facing +x with its middle
 * at the origin: its round fuselage with the tail swept up into a cone and
 * a rounded nose, low swept wings with their dihedral, two turbofans hung
 * from pylons under them, and the swept tailplane and fin, in white with a
 * dark blue fin over grey wings.
 */
export function Airliner() {
  const parts = useMemo(
    () => ({
      body: fuselageGeometry(),
      fin: aerofoilGeometry(FIN, 1),
      left: aerofoilGeometry(WING, -1),
      right: aerofoilGeometry(WING, 1),
      tailLeft: aerofoilGeometry(TAILPLANE, -1),
      tailRight: aerofoilGeometry(TAILPLANE, 1),
    }),
    []
  );
  useEffect(
    () => () => {
      for (const geometry of Rec.values(parts)) {
        geometry.dispose();
      }
    },
    [parts]
  );

  return (
    <group>
      <mesh castShadow geometry={parts.body} receiveShadow>
        <Matter color={AIRCRAFT_COLORS.fuselage} of="paint" />
      </mesh>
      {Arr.map([parts.left, parts.right], (wing) => (
        <mesh castShadow geometry={wing} key={wing.uuid} position={WING_ROOT}>
          <Matter color={AIRCRAFT_COLORS.wing} of="paint" />
        </mesh>
      ))}
      {Arr.map([parts.tailLeft, parts.tailRight], (plane) => (
        <mesh
          castShadow
          geometry={plane}
          key={plane.uuid}
          position={TAILPLANE_ROOT}
        >
          <Matter color={AIRCRAFT_COLORS.wing} of="paint" />
        </mesh>
      ))}
      <mesh
        castShadow
        geometry={parts.fin}
        position={FIN_ROOT}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <Matter color={AIRCRAFT_COLORS.fin} of="paint" />
      </mesh>
      <Engine side={1} />
      <Engine side={-1} />
    </group>
  );
}

/** The airliner's length, in metres, for a lab that sizes its view by it. */
export const AIRLINER_LENGTH = AIRLINER.length;
