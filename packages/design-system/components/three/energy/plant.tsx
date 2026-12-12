import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr } from "effect";
import { DoubleSide } from "three";

/**
 * The buildings of a thermal power station, each standing on y = 0 at its
 * origin, in metres: the turbine hall and the boiler house, the chimney,
 * the reactor's containment, the coal stockpile and the natural-draught
 * cooling tower.
 */

/** A natural-draught cooling tower's radius at its throat and how much wider it is at its foot, as shares of its height. */
const THROAT = 0.26;
const FLARE = 0.14;

/** The outline of a natural-draught cooling tower 1 m tall, base to rim: wide at the foot, pinched high up, flaring at the top. */
const TOWER = Arr.map(Arr.range(0, 24), (step) => {
  const along = step / 24;
  const waist = (along - 0.78) / 0.78;
  return [THROAT + FLARE * waist * waist, along] as const;
});

/** The outline of a containment building 1 m across: a cylinder under a shallow dome. */
const DOME = [
  [0, 0],
  [0.5, 0],
  [0.5, 0.62],
  ...Arr.map(Arr.range(1, 16), (step) => {
    const angle = (step / 16) * (Math.PI / 2);
    return [0.5 * Math.cos(angle), 0.62 + 0.34 * Math.sin(angle)] as const;
  }),
] as const;

/** The outline of a coal stockpile 1 m tall: a slumped cone of loose coal at its angle of repose. */
const PILE = [
  [0, 0],
  [2.6, 0],
  [2.2, 0.18],
  [1.4, 0.62],
  [0.7, 0.92],
  [0.25, 1],
  [0, 1],
] as const;

/**
 * A natural-draught cooling tower `high` metres tall: a hyperbolic shell of
 * weathered concrete on its ring of raking columns, open at the rim, where
 * the warm moist air leaves.
 */
export function CoolingTower({ high }: { readonly high: number }) {
  const columns = Arr.map(Arr.range(0, 23), (column): Placement => {
    const turn = (column / 24) * 2 * Math.PI;
    const radius = (THROAT + FLARE) * high;
    return {
      position: [Math.cos(turn) * radius, high * 0.03, Math.sin(turn) * radius],
      rotation: [0, -turn, 0.15],
    };
  });

  return (
    <group>
      <mesh castShadow position={[0, high * 0.06, 0]} receiveShadow>
        <Turn
          profile={Arr.map(
            TOWER,
            ([radius, along]) => [radius * high, along * high * 0.94] as const
          )}
        />
        <SurfaceMaterial
          color={MACHINE_COLORS.concrete}
          repeat={[10, 8]}
          roughness={0.9}
          side={DoubleSide}
          surface="concrete"
        />
      </mesh>
      <Repeat placements={columns}>
        <boxGeometry args={[high * 0.012, high * 0.07, high * 0.012]} />
        <SurfaceMaterial color={MACHINE_COLORS.concrete} surface="concrete" />
      </Repeat>
    </group>
  );
}

/**
 * A chimney `high` metres tall: a tapering concrete shaft with a dark
 * banded cap, as a station's flue stack stands.
 */
export function Chimney({
  high,
  radius,
}: {
  readonly high: number;
  readonly radius: number;
}) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn
          profile={[
            [0, 0],
            [radius, 0],
            [radius * 0.62, high * 0.97],
            [radius * 0.66, high],
            [radius * 0.5, high],
            [radius * 0.5, high * 0.9],
          ]}
        />
        <SurfaceMaterial
          color={MACHINE_COLORS.concrete}
          repeat={[4, 12]}
          surface="concrete"
        />
      </mesh>
      {Arr.map([0.84, 0.92] as const, (band) => (
        <mesh key={band} position={[0, high * band, 0]}>
          <cylinderGeometry
            args={[
              radius * (0.62 + 0.38 * (1 - band)) * 1.02,
              radius * (0.62 + 0.38 * (1 - band)) * 1.02,
              high * 0.025,
              32,
            ]}
          />
          <Matter color={getColor("WHITE")} of="paint" />
        </mesh>
      ))}
    </group>
  );
}

/** A reactor's containment, `wide` metres across: a concrete cylinder under its dome. */
export function Containment({ wide }: { readonly wide: number }) {
  return (
    <mesh castShadow receiveShadow scale={wide}>
      <Turn profile={DOME} />
      <SurfaceMaterial
        color={ENERGY_COLORS.wallPlaster}
        repeat={[8, 4]}
        surface="concrete"
      />
    </mesh>
  );
}

/**
 * An industrial hall `wide` by `deep` metres and `high` tall: walls clad in
 * profiled steel sheet over a concrete plinth, a ribbon of windows high up,
 * and a shallow roof of standing-seam steel.
 */
export function Hall({
  deep,
  high,
  wide,
}: {
  readonly deep: number;
  readonly high: number;
  readonly wide: number;
}) {
  return (
    <group>
      <mesh castShadow position={[0, 0.5, 0]} receiveShadow>
        <boxGeometry args={[wide + 0.4, 1.4, deep + 0.4]} />
        <SurfaceMaterial color={MACHINE_COLORS.concrete} surface="concrete" />
      </mesh>
      <mesh castShadow position={[0, high / 2 + 0.6, 0]} receiveShadow>
        <boxGeometry args={[wide, high - 1.2, deep]} />
        <SurfaceMaterial
          color={MACHINE_COLORS.galvanised}
          metalness={0.4}
          repeat={[Math.round(wide / 1.2), 1]}
          roughness={0.5}
          surface="winding"
        />
      </mesh>
      <mesh position={[0, high * 0.78, deep / 2 + 0.03]}>
        <boxGeometry args={[wide * 0.86, high * 0.12, 0.06]} />
        <meshPhysicalMaterial
          clearcoat={1}
          color={getColor("SLATE", 800)}
          metalness={0.3}
          roughness={0.1}
        />
      </mesh>
      <mesh castShadow position={[0, high + 0.2, 0]} receiveShadow>
        <boxGeometry args={[wide + 0.8, 0.4, deep + 0.8]} />
        <Matter color={TOWN_COLORS.roofZinc} of="paint" />
      </mesh>
    </group>
  );
}

/** A stockpile of coal `high` metres tall, slumped at its angle of repose. */
export function Stockpile({ high }: { readonly high: number }) {
  return (
    <mesh castShadow receiveShadow scale={high}>
      <Turn profile={PILE} />
      <SurfaceMaterial
        color={ENERGY_COLORS.coalLump}
        repeat={[6, 3]}
        roughness={0.7}
        surface="soil"
      />
    </mesh>
  );
}

/**
 * A pipe run from one place to another, in metres: steel pipe lagged in
 * aluminium cladding, as steam and cooling water run between the halls.
 */
export function PipeRun({
  path,
  radius,
}: {
  readonly path: readonly (readonly [number, number, number])[];
  readonly radius: number;
}) {
  return (
    <mesh castShadow receiveShadow>
      <Sweep
        ends="flat"
        path={{ bend: radius * 4, kind: "route", points: path }}
        radius={radius}
      />
      <Matter of="aluminium" />
    </mesh>
  );
}
