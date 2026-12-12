import { Matter } from "@repo/design-system/components/three/matter/material";
import { getColor } from "@repo/design-system/lib/color";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { Array as Arr } from "effect";

/** The cabinet's width, height and depth, in metres, as a 5 to 15 kWh home battery stands. */
export const CABINET = { deep: 0.32, high: 1.25, wide: 0.62 } as const;

/** How many segments the charge gauge on the door has. */
const SEGMENTS = 10;

/** The concrete pad the cabinet stands on: how far it reaches past the cabinet and how proud of the ground it stands. */
const PAD = { past: 0.14, proud: 0.05 } as const;

/**
 * A lithium battery cabinet as it stands beside a building it backs up: a
 * powder-coated steel cabinet on a concrete pad, with a vent grille, its
 * cable gland, and a gauge of ten segments on its door that light in the
 * charge's colour up to how full it is. It stands on y = 0 with its door
 * facing +z.
 *
 * @param charge - How full the battery is, from 0 to 1
 * @param color - The colour the gauge lights in
 */
export function BatteryCabinet({
  charge,
  color,
}: {
  readonly charge: number;
  readonly color: string;
}) {
  const lit = Math.round(Math.min(Math.max(charge, 0), 1) * SEGMENTS);
  const segment = (CABINET.high * 0.42) / SEGMENTS;

  return (
    <group>
      <mesh position={[0, PAD.proud / 2 - 0.05, 0]} receiveShadow>
        <boxGeometry
          args={[
            CABINET.wide + 2 * PAD.past,
            PAD.proud + 0.1,
            CABINET.deep + 2 * PAD.past,
          ]}
        />
        <Matter color={MACHINE_COLORS.concrete} of="paint" />
      </mesh>
      <group position={[0, PAD.proud, 0]}>
        <mesh castShadow position={[0, CABINET.high / 2, 0]} receiveShadow>
          <boxGeometry args={[CABINET.wide, CABINET.high, CABINET.deep]} />
          <Matter color={MACHINE_COLORS.deckWhite} of="enamel" />
        </mesh>
        <mesh castShadow position={[0, CABINET.high + 0.015, 0.005]}>
          <boxGeometry
            args={[CABINET.wide + 0.03, 0.03, CABINET.deep + 0.04]}
          />
          <Matter color={MACHINE_COLORS.galvanised} of="enamel" />
        </mesh>
        <mesh position={[0, CABINET.high * 0.2, CABINET.deep / 2 + 0.002]}>
          <boxGeometry args={[CABINET.wide * 0.6, 0.12, 0.006]} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
        <mesh position={[0, CABINET.high * 0.62, CABINET.deep / 2 + 0.003]}>
          <boxGeometry args={[0.11, segment * SEGMENTS + 0.04, 0.008]} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
        {Arr.map(Arr.range(0, SEGMENTS - 1), (index) => (
          <mesh
            key={index}
            position={[
              0,
              CABINET.high * 0.62 -
                (segment * SEGMENTS) / 2 +
                segment * (index + 0.5),
              CABINET.deep / 2 + 0.008,
            ]}
          >
            <boxGeometry args={[0.07, segment * 0.7, 0.004]} />
            <Matter
              color={index < lit ? color : getColor("ZINC", 900)}
              glow={index < lit ? 1.6 : 0}
              of="light"
            />
          </mesh>
        ))}
        <mesh
          castShadow
          position={[CABINET.wide / 2 - 0.08, 0.06, CABINET.deep / 2 + 0.02]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.02, 0.024, 0.04, 16]} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
      </group>
    </group>
  );
}

/** Where on the cabinet a cable enters it, from the middle of its foot. */
export const CABINET_GLAND = [
  CABINET.wide / 2 - 0.08,
  PAD.proud + 0.06,
  CABINET.deep / 2 + 0.04,
] as const;
