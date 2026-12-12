import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";

/** The section of a rail and of the back leg, in millimetres: across and through. */
const RAIL = { through: 12, wide: 18 } as const;

/** The stop rail across the foot of the board: how tall and deep it is, in millimetres. */
const STOP = { deep: 12, tall: 12 } as const;

/** How far behind its top the back leg reaches the bench, as a share of the easel's height. */
const SPLAY = 0.55;

/** How far in from the board's sides the rails stand, in millimetres. */
const INSET = 22;

/** One planed beech batten from `from` to `to`, in millimetres, `wide` across. */
function Batten({
  from,
  to,
}: {
  readonly from: readonly [number, number, number];
  readonly to: readonly [number, number, number];
}) {
  const rise = to[1] - from[1];
  const run = to[2] - from[2];
  const long = Math.hypot(rise, run);
  return (
    <mesh
      castShadow
      position={[
        (from[0] + to[0]) / 2,
        (from[1] + to[1]) / 2,
        (from[2] + to[2]) / 2,
      ]}
      receiveShadow
      rotation={[Math.atan2(run, rise), 0, 0]}
    >
      <boxGeometry args={[RAIL.wide, long, RAIL.through]} />
      <Matter of="beech" />
    </mesh>
  );
}

/**
 * A tabletop easel of planed beech standing on the bench at the origin:
 * two rails leaning back at `lean` from the vertical, a stop rail across
 * their feet, and a back leg from the top of the rails to the bench behind.
 * It holds a board `wide` millimetres across, leaning on its rails with its
 * foot on the bench against the stop rail.
 *
 * It is drawn in scene units. Its child is the board, drawn standing on its
 * bottom edge at the origin with its face toward +z, as a clipboard is; the
 * easel leans it back.
 *
 * @param lean - How far the board leans back from the vertical, in radians
 * @param tall - How tall the rails stand above the bench, in millimetres
 * @param wide - How wide the board it holds is, in millimetres
 */
export function Easel({
  children,
  lean,
  tall,
  wide,
}: {
  readonly children: ReactNode;
  readonly lean: number;
  readonly tall: number;
  readonly wide: number;
}) {
  const back = Math.tan(lean);
  const behind = RAIL.through / 2 + 3.2;
  const top = [0, tall, -tall * back - behind] as const;

  return (
    <group>
      <group scale={MILLIMETRE}>
        {Arr.map([-1, 1], (side) => (
          <Batten
            from={[side * (wide / 2 - INSET), 0, -behind]}
            key={side}
            to={[side * (wide / 2 - INSET), top[1], top[2]]}
          />
        ))}
        <Batten
          from={[0, tall - RAIL.wide, top[2] - RAIL.through]}
          to={[0, 0, top[2] - tall * SPLAY]}
        />
        <mesh
          castShadow
          position={[0, STOP.tall / 2, STOP.deep / 2 + 0.6]}
          receiveShadow
        >
          <boxGeometry args={[wide - INSET, STOP.tall, STOP.deep]} />
          <Matter of="beech" />
        </mesh>
      </group>
      <group rotation={[-lean, 0, 0]}>{children}</group>
    </group>
  );
}
