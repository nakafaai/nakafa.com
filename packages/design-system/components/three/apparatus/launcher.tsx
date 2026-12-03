import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { TARGET_COLORS } from "@repo/design-system/lib/material/target";
import { Array as Arr } from "effect";
import { DoubleSide } from "three";

/** How wide the launcher's bore is, in metres: the ball it fires fills it. */
export const BORE = 0.075;

/** How long the barrel is, and how far behind its muzzle it turns in its yoke, in metres. */
const BARREL_LONG = 0.68;
const PIVOT = 0.46;

/** The barrel's outline: up its outside from the breech to the muzzle, then down its bore. */
const BARREL = [
  [0, 0],
  [0.094, 0],
  [0.104, 0.012],
  [0.104, 0.09],
  [0.09, 0.1],
  [0.09, 0.61],
  [0.1, 0.62],
  [0.1, 0.672],
  [0.094, BARREL_LONG],
  [BORE + 0.004, BARREL_LONG],
  [BORE + 0.003, 0.1],
  [0, 0.1],
] as const;

/** The brass ring shrunk onto the muzzle. */
const MUZZLE_RING = [
  [0.1005, 0.625],
  [0.1035, 0.629],
  [0.1035, 0.663],
  [0.1005, 0.667],
] as const;

/** The knurled collar the launcher is cocked by. */
const COLLAR = [
  [0.0905, 0.385],
  [0.101, 0.39],
  [0.101, 0.455],
  [0.0905, 0.46],
] as const;

/** The trunnion the barrel turns on, lying along its own axis. */
const TRUNNION = [
  [0, -0.146],
  [0.019, -0.146],
  [0.022, -0.143],
  [0.022, 0.143],
  [0.019, 0.146],
  [0, 0.146],
] as const;

/** The launcher's foot, cast heavy so the recoil does not walk it. */
const FOOT = [
  [0, 0],
  [0.25, 0],
  [0.26, 0.01],
  [0.26, 0.022],
  [0.2, 0.05],
  [0.07, 0.06],
  [0.045, 0.1],
  [0, 0.1],
] as const;

/** How long, deep, thick and tall one bench table is, in metres. */
const TABLE = { deep: 0.9, high: 0.9, long: 1.8, top: 0.045 } as const;

/** How tall the bench stands over the floor, in metres. */
export const BENCH_HIGH = TABLE.high;

/** Where a table's four legs stand, as shares of its half length and half depth. */
const LEGS = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

/**
 * A spring launcher on its floor stand: a blued steel barrel with a brass
 * muzzle ring and a knurled cocking collar, turning in a yoke at the angle
 * it is aimed, on a column with a heavy foot. Its muzzle is at the origin
 * and it fires along +x, raised by `aim` radians.
 *
 * @param aim - How far the barrel is raised from level, in radians
 * @param drop - How far below the muzzle the floor is, in metres
 */
export function Launcher({
  aim,
  drop,
}: {
  readonly aim: number;
  readonly drop: number;
}) {
  const pivot = [-PIVOT * Math.cos(aim), -PIVOT * Math.sin(aim)] as const;
  const yoke = pivot[1] - 0.24;
  const column = [
    [pivot[0], -drop + 0.09, 0],
    [pivot[0], yoke, 0],
  ] as const;

  return (
    <group>
      <group
        position={[
          -BARREL_LONG * Math.cos(aim),
          -BARREL_LONG * Math.sin(aim),
          0,
        ]}
        rotation={[0, 0, aim - Math.PI / 2]}
      >
        <mesh castShadow>
          <Turn profile={BARREL} />
          <SurfaceMaterial
            coat={0.5}
            color={TARGET_COLORS.barrel}
            metalness={0.8}
            repeat={[3, 4]}
            roughness={0.34}
            side={DoubleSide}
            surface="brushed"
          />
        </mesh>
        <mesh castShadow>
          <Turn profile={MUZZLE_RING} />
          <SurfaceMaterial
            color={TARGET_COLORS.brass}
            metalness={0.95}
            repeat={[3, 1]}
            roughness={0.25}
            surface="brushed"
          />
        </mesh>
        <mesh castShadow>
          <Turn profile={COLLAR} />
          <SurfaceMaterial
            color={TARGET_COLORS.steel}
            metalness={0.9}
            repeat={[8, 1]}
            roughness={0.4}
            surface="knurl"
          />
        </mesh>
      </group>
      {Arr.map([1, -1] as const, (side) => (
        <RoundedBox
          args={[0.11, 0.34, 0.02]}
          castShadow
          key={side}
          position={[pivot[0], pivot[1] - 0.07, side * 0.118]}
          radius={0.008}
          smoothness={3}
        >
          <SurfaceMaterial
            color={TARGET_COLORS.base}
            metalness={0.7}
            repeat={[2, 3]}
            roughness={0.5}
            surface="cast"
          />
        </RoundedBox>
      ))}
      <mesh
        castShadow
        position={[pivot[0], pivot[1], 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <Turn profile={TRUNNION} />
        <SurfaceMaterial
          color={TARGET_COLORS.steel}
          metalness={0.9}
          repeat={[1, 1]}
          roughness={0.3}
          surface="brushed"
        />
      </mesh>
      <RoundedBox
        args={[0.13, 0.03, 0.256]}
        castShadow
        position={[pivot[0], yoke + 0.015, 0]}
        radius={0.008}
        smoothness={3}
      >
        <SurfaceMaterial
          color={TARGET_COLORS.base}
          metalness={0.7}
          repeat={[2, 2]}
          roughness={0.5}
          surface="cast"
        />
      </RoundedBox>
      <mesh castShadow>
        <Sweep path={column} radius={0.03} />
        <SurfaceMaterial
          color={TARGET_COLORS.steel}
          metalness={0.9}
          repeat={[6, 1]}
          roughness={0.3}
          surface="brushed"
        />
      </mesh>
      <mesh castShadow position={[pivot[0], -drop, 0]} receiveShadow>
        <Turn profile={FOOT} />
        <SurfaceMaterial
          color={TARGET_COLORS.base}
          metalness={0.7}
          repeat={[4, 1]}
          roughness={0.55}
          surface="cast"
        />
      </mesh>
    </group>
  );
}

/**
 * A row of laboratory tables pushed end to end into one long bench: beech
 * tops on welded steel frames. The bench top is at the origin's height and
 * the row runs along +x from the origin.
 *
 * @param tables - How many tables stand in the row
 */
export function RangeBench({ tables }: { readonly tables: number }) {
  return (
    <group>
      {Arr.map(Arr.range(0, tables - 1), (table) => (
        <group
          key={table}
          position={[(table + 0.5) * (TABLE.long + 0.004), 0, 0]}
        >
          <RoundedBox
            args={[TABLE.long, TABLE.top, TABLE.deep]}
            castShadow
            position={[0, -TABLE.top / 2, 0]}
            radius={0.008}
            receiveShadow
            smoothness={3}
          >
            <SurfaceMaterial
              coat={0.35}
              color={TARGET_COLORS.benchTop}
              repeat={[3, 1.5]}
              roughness={0.5}
              surface="wood"
            />
          </RoundedBox>
          {Arr.map([1, -1] as const, (side) => (
            <RoundedBox
              args={[TABLE.long - 0.16, 0.07, 0.03]}
              castShadow
              key={side}
              position={[
                0,
                -TABLE.top - 0.035,
                side * (TABLE.deep / 2 - 0.075),
              ]}
              radius={0.006}
              smoothness={2}
            >
              <SurfaceMaterial
                color={TARGET_COLORS.benchFrame}
                metalness={0.6}
                repeat={[6, 1]}
                roughness={0.5}
                surface="paint"
              />
            </RoundedBox>
          ))}
          {Arr.map(LEGS, ([along, across]) => (
            <RoundedBox
              args={[0.045, TABLE.high - TABLE.top, 0.045]}
              castShadow
              key={`${along}:${across}`}
              position={[
                along * (TABLE.long / 2 - 0.08),
                -TABLE.top - (TABLE.high - TABLE.top) / 2,
                across * (TABLE.deep / 2 - 0.075),
              ]}
              radius={0.008}
              smoothness={2}
            >
              <SurfaceMaterial
                color={TARGET_COLORS.benchFrame}
                metalness={0.6}
                repeat={[1, 8]}
                roughness={0.5}
                surface="paint"
              />
            </RoundedBox>
          ))}
        </group>
      ))}
    </group>
  );
}
