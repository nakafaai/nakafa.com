import { panelSize } from "@repo/design-system/components/three/energy/cells";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";

/** The concrete footing's radius, how far it stands proud of the ground, and how deep it goes. */
const FOOTING = { deep: 0.5, proud: 0.04, radius: 0.17 } as const;

/** The steel pole's radius. */
const POLE = 0.045;

/** How far the two rails that carry the panel stand either side of its middle. */
const RAILS = 0.28;

/** The height of the cross-beam on the tilt head and of each rail on it. */
const BEAM = 0.05;
const RAIL = 0.04;

/** Where the adjustable strut meets the pole below the pivot, and how far along the panel it holds it. */
const STRUT = { below: 0.42, out: 0.52 } as const;

/** The four anchor bolts through the pole's base plate. */
const BOLTS: readonly Placement[] = Arr.map(
  [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ] as const,
  ([x, z]) => ({ position: [x * 0.09, 0.012, z * 0.09] })
);

/** The hot-dip galvanised steel of the pole, the head and the strut. */
function Galvanised() {
  return (
    <SurfaceMaterial
      color={MACHINE_COLORS.galvanised}
      metalness={1}
      roughness={0.62}
      surface="brushed"
    />
  );
}

/**
 * How high above the pivot the top of the rails stands: the cross-beam and a
 * rail stacked on it, so the panel's back rests on the rails.
 */
export const MOUNT_DECK = BEAM + RAIL;

/**
 * A single-pole tilting mount for one solar panel, as it stands in a field:
 * a galvanised steel pole on a bolted base plate over a concrete footing set
 * flush in the ground, a tilt head that pivots about z, two aluminium rails
 * across a cross-beam, and an adjustable strut from the pole that holds the
 * rails at the chosen tilt. The panel (the children) rests on the rails with
 * its length along x; a positive tilt lowers its −x edge, turning its face
 * toward −x.
 *
 * @param height - The height of the pivot above the ground, in metres
 * @param tilt - The tilt of the panel from flat, in radians
 */
export function PoleMount({
  children,
  height,
  tilt,
}: {
  readonly children: ReactNode;
  readonly height: number;
  readonly tilt: number;
}) {
  const { length } = panelSize();
  const hold = [
    STRUT.out * Math.cos(tilt) - (BEAM / 2) * Math.sin(tilt),
    height + STRUT.out * Math.sin(tilt) + (BEAM / 2) * Math.cos(tilt),
    0,
  ] as const;

  return (
    <group>
      <mesh position={[0, FOOTING.proud - FOOTING.deep / 2, 0]} receiveShadow>
        <cylinderGeometry
          args={[FOOTING.radius, FOOTING.radius * 1.04, FOOTING.deep, 40]}
        />
        <SurfaceMaterial
          color={MACHINE_COLORS.concrete}
          repeat={[3, 1]}
          surface="concrete"
        />
      </mesh>
      <group position={[0, FOOTING.proud, 0]}>
        <mesh castShadow position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[0.24, 0.012, 0.24]} />
          <Galvanised />
        </mesh>
        <Repeat placements={BOLTS}>
          <cylinderGeometry args={[0.011, 0.011, 0.03, 6]} />
          <Matter of="steel" />
        </Repeat>
      </group>
      <mesh castShadow receiveShadow>
        <Sweep
          ends="flat"
          path={[
            [0, FOOTING.proud, 0],
            [0, height - 0.02, 0],
          ]}
          radius={POLE}
        />
        <Galvanised />
      </mesh>
      <mesh castShadow position={[0, height, 0]}>
        <boxGeometry args={[0.1, 0.12, 0.14]} />
        <Galvanised />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="flat"
          path={[[0, height - STRUT.below, 0], hold]}
          radius={0.016}
        />
        <Galvanised />
      </mesh>
      <group position={[0, height, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.2, 24]} />
          <Matter of="steel" />
        </mesh>
        <mesh castShadow position={[0, BEAM / 2, 0]} receiveShadow>
          <boxGeometry args={[0.08, BEAM, RAILS * 2 + 0.1]} />
          <Galvanised />
        </mesh>
        {Arr.map([-1, 1] as const, (side) => (
          <mesh
            castShadow
            key={side}
            position={[0, BEAM + RAIL / 2, side * RAILS]}
            receiveShadow
          >
            <boxGeometry args={[length * 0.92, RAIL, 0.04]} />
            <Matter color={MATTER_COLORS.aluminium} of="anodised" />
          </mesh>
        ))}
        <group position={[0, MOUNT_DECK, 0]} rotation={[0, Math.PI / 2, 0]}>
          {children}
        </group>
      </group>
    </group>
  );
}
