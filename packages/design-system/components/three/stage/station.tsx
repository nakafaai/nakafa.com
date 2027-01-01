import { RoundedBox } from "@react-three/drei";
import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { STATION_COLORS } from "@repo/design-system/lib/material/station";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { InstancedMesh } from "three";
import { Matrix4 } from "three";

/**
 * The measures of an open commuter platform along a line on x, in metres:
 * the platform's edge 1.75 m from the track's middle on +z, its deck 1.1 m
 * over the rails and 9 m deep, a lamp post at its back every 8 m, and a
 * retaining wall 4.4 m from the track's middle on -z with a downpipe every
 * 8 m.
 */
export const STATION = {
  bay: 8,
  deck: 1.1,
  deep: 9,
  edge: 1.75,
  wall: 4.4,
} as const;

/** The colours of the station, as a camera sees them in daylight. */
const COLORS = {
  coping: STATION_COLORS.coping,
  deck: STATION_COLORS.deck,
  lamp: STATION_COLORS.lamp,
  safety: STATION_COLORS.safetyLine,
  trackbed: STATION_COLORS.trackbed,
  wall: STATION_COLORS.wall,
} as const;

/** How tall the retaining wall stands over the rails. */
const WALL_HEIGHT = 6.2;

/** A lamp post from the deck up, its arm and lantern, turned about its axis. */
const LAMP = [
  [0, 0],
  [0.1, 0],
  [0.06, 0.15],
  [0.045, 3.6],
  [0.16, 3.65],
  [0.18, 3.8],
  [0.06, 3.95],
  [0, 3.97],
] as const;

/** A downpipe down the face of the retaining wall. */
const PIPE = [
  [0, 0],
  [0.07, 0],
  [0.055, 0.1],
  [0.055, WALL_HEIGHT - 0.1],
  [0.07, WALL_HEIGHT],
  [0, WALL_HEIGHT],
] as const;

/** One long slab of the station: a box with its edges rounded a little. */
function Slab({
  children,
  place,
  size,
}: {
  readonly children: ReactNode;
  readonly place: readonly [number, number, number];
  readonly size: readonly [number, number, number];
}) {
  return (
    <RoundedBox
      args={[size[0], size[1], size[2]]}
      castShadow
      position={place}
      radius={0.03}
      receiveShadow
      smoothness={2}
    >
      {children}
    </RoundedBox>
  );
}

/**
 * One fitting repeated every bay along the station, at `y` and `z`, as a
 * single instanced draw: the lamp posts on the platform or the downpipes on
 * the wall.
 */
function Bays({
  children,
  count,
  far,
  y,
  z,
}: {
  readonly children: ReactNode;
  readonly count: number;
  readonly far: number;
  readonly y: number;
  readonly z: number;
}) {
  const fittings = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = fittings.current;
    if (mesh === null) {
      return;
    }
    const spot = new Matrix4();
    for (let index = 0; index < count; index += 1) {
      mesh.setMatrixAt(
        index,
        spot.makeTranslation(-far + (index + 0.5) * STATION.bay, y, z)
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, far, y, z]);

  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
      ref={fittings}
    >
      {children}
    </instancedMesh>
  );
}

/**
 * An open commuter platform along a line on x at real size, in metres, as
 * `STATION` measures it, running `far` metres each way: the deck with its
 * white coping and yellow safety line, lamp posts along its back, the
 * retaining wall across the track with its downpipes, and the concrete
 * between them that the rails are laid on, its top 2 mm over the ground
 * and under the rail's own bed. Every fitting repeats every 8 m, so the
 * whole station can slide by up to a bay and look the same.
 *
 * @param far - How far the station runs each way from its middle, in metres
 */
export function Station({ far }: { readonly far: number }) {
  const count = Math.floor((2 * far) / STATION.bay);
  const length = 2 * far;
  return (
    <group>
      <Slab
        place={[0, STATION.deck / 2, STATION.edge + STATION.deep / 2]}
        size={[length, STATION.deck, STATION.deep]}
      >
        <Matter color={COLORS.deck} of="paint" />
      </Slab>
      <Slab
        place={[0, STATION.deck + 0.005, STATION.edge + 0.12]}
        size={[length, 0.02, 0.24]}
      >
        <Matter color={COLORS.coping} of="paint" />
      </Slab>
      <Slab
        place={[0, STATION.deck + 0.006, STATION.edge + 0.6]}
        size={[length, 0.02, 0.3]}
      >
        <Matter color={COLORS.safety} of="paint" />
      </Slab>
      <Bays
        count={count}
        far={far}
        y={STATION.deck}
        z={STATION.edge + STATION.deep - 0.4}
      >
        <Turn profile={LAMP} />
        <Matter color={COLORS.lamp} of="enamel" />
      </Bays>
      <Slab
        place={[0, WALL_HEIGHT / 2, -STATION.wall - 0.25]}
        size={[length, WALL_HEIGHT, 0.5]}
      >
        <Matter color={COLORS.wall} of="paint" />
      </Slab>
      <Bays count={count} far={far} y={0} z={-STATION.wall + 0.07}>
        <Turn profile={PIPE} />
        <Matter color={COLORS.lamp} of="paint" />
      </Bays>
      <Slab
        place={[0, -0.028, (STATION.edge - STATION.wall) / 2]}
        size={[length, 0.06, STATION.edge + STATION.wall]}
      >
        <Matter color={COLORS.trackbed} of="paint" />
      </Slab>
    </group>
  );
}
