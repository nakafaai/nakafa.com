import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { Array as Arr } from "effect";

/** The forebay's outside width along x and depth along z, its wall thickness, and how deep it is sunk below its rim's ground, in metres. */
const BAY = { deep: 2.6, footing: 0.5, wall: 0.2, wide: 3.2 } as const;

/** How high the forebay's walls stand above the ground it is sunk into. */
const RIM = 1;

/** A penstock saddle's width along the pipe, its height and its width across. */
const SADDLE = { across: 1.1, along: 0.9, high: 0.9 } as const;

/**
 * The forebay of a small hydro scheme: an open concrete tank on the hill's
 * brow that calms the stream before the penstock takes it, sunk into the
 * ground with its walls a metre proud and its water standing `pond`
 * metres above the ground. It stands on y = 0, centred on its origin.
 *
 * @param pond - How high the water stands above the ground, in metres, below the rim
 */
export function Forebay({ pond }: { readonly pond: number }) {
  const bottom = -BAY.footing;
  const high = RIM - bottom;
  const inside = {
    deep: BAY.deep - 2 * BAY.wall,
    wide: BAY.wide - 2 * BAY.wall,
  };
  const walls = [
    { at: [0, 0, (BAY.deep - BAY.wall) / 2], size: [BAY.wide, BAY.wall] },
    { at: [0, 0, -(BAY.deep - BAY.wall) / 2], size: [BAY.wide, BAY.wall] },
    { at: [(BAY.wide - BAY.wall) / 2, 0, 0], size: [BAY.wall, inside.deep] },
    { at: [-(BAY.wide - BAY.wall) / 2, 0, 0], size: [BAY.wall, inside.deep] },
  ] as const;
  const water = Math.min(pond, RIM - 0.08) - bottom;

  return (
    <group>
      {Arr.map(walls, (wall) => (
        <mesh
          castShadow
          key={`${wall.at[0]}:${wall.at[2]}`}
          position={[wall.at[0], bottom + high / 2, wall.at[2]]}
          receiveShadow
        >
          <boxGeometry args={[wall.size[0], high, wall.size[1]]} />
          <SurfaceMaterial color={MACHINE_COLORS.concrete} surface="concrete" />
        </mesh>
      ))}
      <mesh position={[0, bottom + water / 2, 0]}>
        <boxGeometry args={[inside.wide, water, inside.deep]} />
        <Matter color={ENERGY_COLORS.kettleWater} of="liquid" />
      </mesh>
    </group>
  );
}

/**
 * The concrete saddles a penstock rests on, one at each place given: a
 * block whose top meets the pipe's underside. Each place is the point on
 * the pipe's axis above the saddle.
 *
 * @param under - The places on the pipe's axis the saddles carry
 * @param radius - The pipe's outer radius, in metres
 */
export function PipeSaddles({
  radius,
  under,
}: {
  readonly radius: number;
  readonly under: readonly (readonly [number, number, number])[];
}) {
  const placements = Arr.map(
    under,
    ([x, y, z]): Placement => ({
      position: [x, y - radius - SADDLE.high / 2 + 0.06, z],
    })
  );

  return (
    <Repeat placements={placements}>
      <boxGeometry args={[SADDLE.along, SADDLE.high, SADDLE.across]} />
      <SurfaceMaterial color={MACHINE_COLORS.concrete} surface="concrete" />
    </Repeat>
  );
}
