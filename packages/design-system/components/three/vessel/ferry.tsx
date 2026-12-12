import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  heaveAt,
  rollAt,
  trimAt,
} from "@repo/design-system/components/three/vehicle/motion";
import type { WakeRig } from "@repo/design-system/components/three/vehicle/wake";
import { Wake } from "@repo/design-system/components/three/vehicle/wake";
import type { HullLines } from "@repo/design-system/components/three/vessel/hull";
import { hullGeometry } from "@repo/design-system/components/three/vessel/hull";
import { BOAT_COLORS } from "@repo/design-system/lib/material/boat";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { Array as Arr } from "effect";
import type { Ref } from "react";
import { useEffect, useImperativeHandle, useMemo, useRef } from "react";
import type { Group } from "three";

/**
 * A small passenger ferry at real size, in metres, facing +x with its origin
 * on the keel amidships: 34 m long, 9 m in beam, 3.4 m deep and drawing
 * 1.8 m, as an island ferry measures.
 */
const FERRY = {
  beam: 9,
  depth: 3.4,
  draught: 1.8,
  length: 34,
} as const;

/** The lines of the hull: a fine raked bow, a full body and a broad transom. */
const LINES: HullLines = {
  beam: FERRY.beam,
  bow: 0.34,
  depth: FERRY.depth,
  forefoot: 0.2,
  length: FERRY.length,
  rake: 0.3,
  run: 0.14,
  sheer: 0.1,
  square: 4.2,
  transom: 0.84,
};

/** The ferry's length overall, in metres. */
export const FERRY_LENGTH = FERRY.length;

/** The fastest the ferry is drawn moving through the water, in m/s: about 17 knots. */
const CRUISE = 9;

/**
 * The decks of the superstructure, from the main deck up: where each block
 * runs along the hull, how wide it is as a share of the beam, how tall, and
 * how high its windows run.
 */
const BLOCKS = [
  { from: -11, height: 2.6, key: "saloon", to: 8, width: 0.84 },
  { from: -8, height: 2.3, key: "upper", to: 4.5, width: 0.7 },
  { from: 0.5, height: 2, key: "bridge", to: 4.2, width: 0.6 },
] as const;

/** The windows' band in each block: its bottom and top as shares of the block's height. */
const WINDOWS = [0.42, 0.78] as const;

/** Where the ferry's deck stands above its keel. */
const DECK = FERRY.depth;

/** What a simulation drives on the ferry every frame. */
export interface FerryRig {
  /**
   * Puts the ferry at a place on the water, heading `yaw` radians about the
   * vertical from +x, moving through the water at `speed` m/s, at the
   * water's time `time` in seconds: it rides the swell and its wake follows.
   */
  readonly drive: (
    x: number,
    z: number,
    yaw: number,
    speed: number,
    time: number
  ) => void;
}

/** One block of the superstructure: painted walls, a band of dark windows round it and a pale roof. */
function Block({
  base,
  from,
  height,
  to,
  width,
}: {
  readonly base: number;
  readonly from: number;
  readonly height: number;
  readonly to: number;
  readonly width: number;
}) {
  const long = to - from;
  const wide = FERRY.beam * width;
  const middle = (from + to) / 2;
  const [low, high] = WINDOWS;

  return (
    <group position={[middle, base, 0]}>
      <mesh castShadow position={[0, height / 2, 0]} receiveShadow>
        <boxGeometry args={[long, height, wide]} />
        <SurfaceMaterial
          color={MARINE_COLORS.housing}
          repeat={[long / 4, height / 4]}
          roughness={0.5}
          surface="paint"
        />
      </mesh>
      <mesh position={[0, height * ((low + high) / 2), 0]}>
        <boxGeometry args={[long + 0.06, height * (high - low), wide + 0.06]} />
        <meshStandardMaterial
          color={MARINE_COLORS.glass}
          metalness={0.4}
          roughness={0.12}
        />
      </mesh>
      <mesh castShadow position={[0, height + 0.06, 0]} receiveShadow>
        <boxGeometry args={[long + 0.3, 0.12, wide + 0.3]} />
        <SurfaceMaterial
          color={MARINE_COLORS.roof}
          repeat={[long / 4, wide / 4]}
          roughness={0.7}
          surface="paint"
        />
      </mesh>
    </group>
  );
}

/**
 * A small passenger ferry with a painted hull over antifouling, a deck of
 * non-slip paint, a saloon, an upper deck and a bridge with bands of dark
 * windows, a funnel in the company's colour, an orange rescue boat and a
 * radar mast. A simulation drives it through `ref`: it rides the swell, its
 * bow lifts a little with its speed, and its wake trails straight astern.
 *
 * @param color - The hull's paint, which a lab ties to its legend
 * @param level - The height of the water it floats on
 * @param ref - What a simulation drives each frame
 */
export function Ferry({
  color,
  level,
  ref,
}: {
  readonly color: string;
  readonly level: number;
  readonly ref: Ref<FerryRig>;
}) {
  const ship = useRef<Group>(null);
  const hull = useRef<Group>(null);
  const wake = useRef<WakeRig>(null);
  const shell = useMemo(
    () => ({
      bottom: hullGeometry(LINES, 0, FERRY.draught + 0.15),
      topside: hullGeometry(LINES, FERRY.draught + 0.15, DECK * 2),
    }),
    []
  );
  useEffect(
    () => () => {
      shell.bottom.dispose();
      shell.topside.dispose();
    },
    [shell]
  );

  useImperativeHandle(ref, () => ({
    drive: (x, z, yaw, speed, time) => {
      const through = Math.min(speed, CRUISE);
      ship.current?.position.set(x, level, z);
      ship.current?.rotation.set(0, yaw, 0);
      hull.current?.position.set(
        0,
        heaveAt(time, 0.4) * 0.4 - FERRY.draught,
        0
      );
      hull.current?.rotation.set(
        rollAt(time, 0.4) * 0.3,
        0,
        trimAt(through, FERRY.length) * 0.3
      );
      wake.current?.trail(through, FERRY.length, time);
    },
  }));

  return (
    <group ref={ship}>
      <group position={[-FERRY.length / 2 + 1, 0.05, 0]}>
        <Wake ref={wake} />
      </group>
      <group ref={hull}>
        <mesh castShadow geometry={shell.bottom}>
          <SurfaceMaterial
            attach="material-0"
            color={BOAT_COLORS.antifoul}
            repeat={[4, 2]}
            roughness={0.75}
            surface="paint"
          />
        </mesh>
        <mesh castShadow geometry={shell.topside} receiveShadow>
          <SurfaceMaterial
            attach="material-0"
            coat={0.5}
            color={color}
            repeat={[6, 2]}
            roughness={0.4}
            surface="paint"
          />
          <SurfaceMaterial
            attach="material-1"
            color={MARINE_COLORS.deck}
            repeat={[8, 3]}
            roughness={0.85}
            surface="paint"
          />
        </mesh>
        {Arr.map(BLOCKS, (block, index) => (
          <Block
            base={
              DECK +
              Arr.reduce(
                Arr.take(BLOCKS, index),
                0,
                (sum, below) => sum + below.height + 0.12
              )
            }
            from={block.from}
            height={block.height}
            key={block.key}
            to={block.to}
            width={block.width}
          />
        ))}
        <group position={[-5.5, DECK + 4.9, 0]}>
          <mesh castShadow position={[0, 1.2, 0]} scale={[1.6, 1, 1]}>
            <cylinderGeometry args={[0.85, 0.95, 2.4, 20]} />
            <SurfaceMaterial
              color={MARINE_COLORS.funnel}
              repeat={[2, 1]}
              roughness={0.45}
              surface="paint"
            />
          </mesh>
          <mesh position={[0, 2.5, 0]} scale={[1.6, 1, 1]}>
            <cylinderGeometry args={[0.86, 0.86, 0.3, 20]} />
            <meshStandardMaterial color={MARINE_COLORS.band} roughness={0.6} />
          </mesh>
        </group>
        <group position={[-3, DECK + 5.05, FERRY.beam * 0.3]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.75, 3.4, 6, 14]} />
            <SurfaceMaterial
              color={MARINE_COLORS.rescue}
              repeat={[1, 1]}
              roughness={0.5}
              surface="plastic"
            />
          </mesh>
        </group>
        <group position={[2.6, DECK + 7.1, 0]}>
          <mesh castShadow position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 2.8, 8]} />
            <meshStandardMaterial
              color={MARINE_COLORS.mast}
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
          <mesh castShadow position={[0, 2.6, 0]}>
            <boxGeometry args={[0.3, 0.12, 2.6]} />
            <meshStandardMaterial color={MARINE_COLORS.band} roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
