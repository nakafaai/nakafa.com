import { RoundedBox } from "@react-three/drei";
import { Boil } from "@repo/design-system/components/three/apparatus/boil";
import {
  BLOCK,
  BRICK,
  boreAt,
  DOME,
  domeOutline,
  FEED_PIPE,
  GAS_PIPE,
  INLET,
  OUTLET,
  OUTLET_PIPE,
  SLURRY,
  SLURRY_DEPTH,
  STOVE,
  slurryOutline,
} from "@repo/design-system/components/three/energy/dome";
import {
  Burner,
  Flame,
} from "@repo/design-system/components/three/energy/flame";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BENCH_COLORS } from "@repo/design-system/lib/material/bench";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { KITCHEN_COLORS } from "@repo/design-system/lib/material/kitchen";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { BufferGeometry } from "three";
import { DoubleSide, ExtrudeGeometry, Path, Shape, ShapeGeometry } from "three";

/** The back half of a turn: what a section cut on z = 0 leaves standing behind the cut. */
const BACK = [Math.PI / 2, Math.PI] as const;

/** The kitchen hut on the ground over the digester's right side: its middle, its size, and how tall its stove stands. */
const HUT = { at: 0.29, deep: 0.17, high: 0.15, long: 0.22 } as const;
const STOVE_HIGH = 0.045;

/** The concrete chamber at the ground over each end of the slurry: its side and its height over the grass. */
const CHAMBER = { high: 0.03, side: 0.07 } as const;

/** Points of an outline turned on its axis, laid in the plane of the cut, on both sides of the axis. */
function sectionOf(outline: readonly (readonly [number, number])[]) {
  const right = Arr.filter(outline, ([radius]) => radius > 0);
  return [
    ...Arr.map(
      Arr.reverse(right),
      ([radius, height]) => [-radius, height] as const
    ),
    ...right,
  ] as const;
}

/** A flat face in the plane of the cut: `outline` with `hole` taken out of it. */
function faceOf(
  outline: readonly (readonly [number, number])[],
  hole?: readonly (readonly [number, number])[]
) {
  const shape = new Shape();
  shape.moveTo(outline[0][0], outline[0][1]);
  for (const [x, y] of Arr.drop(outline, 1)) {
    shape.lineTo(x, y);
  }
  shape.closePath();
  if (hole) {
    const gap = new Path();
    gap.moveTo(hole[0][0], hole[0][1]);
    for (const [x, y] of Arr.drop(hole, 1)) {
      gap.lineTo(x, y);
    }
    gap.closePath();
    shape.holes = [gap];
  }
  return shape;
}

/** Geometry made once for the model and freed with it. */
function useOwned<T extends BufferGeometry>(build: () => T) {
  const [geometry] = useState(build);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/**
 * The kitchen hut on the ground: plastered walls at its back and right,
 * a roof of corrugated iron, a single-burner stove fed by the gas pipe,
 * whatever burns on it as `children`, and a pot over it.
 */
function Kitchen({ children }: { readonly children: ReactNode }) {
  return (
    <group position={[0, BLOCK.top, 0]}>
      {Arr.map(
        [
          {
            at: [HUT.at, HUT.high / 2, -HUT.deep + 0.005],
            size: [HUT.long, HUT.high, 0.01],
          },
          {
            at: [HUT.at + HUT.long / 2 - 0.005, HUT.high / 2, -HUT.deep / 2],
            size: [0.01, HUT.high, HUT.deep],
          },
        ] as const,
        (wall) => (
          <RoundedBox
            args={[...wall.size]}
            castShadow
            key={Arr.join(Arr.map(wall.at, String), ":")}
            position={wall.at}
            radius={0.002}
            receiveShadow
            smoothness={2}
          >
            <SurfaceMaterial
              color={ENERGY_COLORS.wallPlaster}
              repeat={[3, 2]}
              roughness={0.9}
              surface="concrete"
            />
          </RoundedBox>
        )
      )}
      <RoundedBox
        args={[HUT.long + 0.03, 0.006, HUT.deep + 0.02]}
        castShadow
        position={[HUT.at, HUT.high + 0.003, -HUT.deep / 2 + 0.01]}
        radius={0.002}
        receiveShadow
        smoothness={2}
      >
        <Matter finish="cast" of="steel" />
      </RoundedBox>
      <RoundedBox
        args={[0.07, STOVE_HIGH, 0.06]}
        castShadow
        position={[STOVE.x, STOVE_HIGH / 2, STOVE.back]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <Matter color={KITCHEN_COLORS.stove} of="enamel" />
      </RoundedBox>
      <group position={[STOVE.x, STOVE_HIGH, STOVE.back]}>
        <mesh castShadow>
          <Turn
            profile={[
              [0, 0],
              [0.016, 0],
              [0.016, 0.006],
              [0.012, 0.008],
              [0, 0.008],
            ]}
          />
          <Matter finish="cast" of="iron" />
        </mesh>
        <group position={[0, 0.007, 0]}>{children}</group>
        <mesh castShadow position={[0, 0.034, 0]}>
          <Turn
            profile={[
              [0, 0],
              [0.032, 0],
              [0.034, 0.004],
              [0.034, 0.04],
              [0.036, 0.042],
            ]}
            wall={0.0015}
          />
          <Matter finish="brushed" of="aluminium" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * A cutaway teaching model of a household fixed-dome biogas digester at
 * 1 : 20 on its walnut base board, the board's top on y = 0, cut through
 * the dome's middle on the reader's side (z = 0): a
 * brick dome buried in a block of soil under the yard's grass, its slurry
 * of dung and water below and its biogas under the crown, bubbles of gas
 * rising through the slurry as fast as `gas` says the microbes make it,
 * the feed pipe from the inlet tank, the outlet to the displacement pit,
 * and the gas pipe up to a kitchen hut whose stove burns a ring of blue
 * flame as tall as `flame` allows.
 *
 * @example
 * <DigesterModel flame={0.5} gas={() => 0.5} />
 *
 * @param gas - How fast the slurry gives off gas now, from 0 to 1
 * @param flame - How tall the stove's flame stands, from 0 to 1
 */
export function DigesterModel({
  flame,
  gas,
}: {
  readonly flame: number;
  readonly gas: () => number;
}) {
  const ground = useOwned(() => {
    const cut = faceOf(
      [
        [BLOCK.left, 0],
        [BLOCK.right, 0],
        [BLOCK.right, BLOCK.top],
        [BLOCK.left, BLOCK.top],
      ],
      sectionOf(domeOutline(BRICK))
    );
    const block = new ExtrudeGeometry(cut, {
      bevelEnabled: false,
      depth: BLOCK.back,
    });
    block.translate(0, 0, -BLOCK.back);
    return block;
  });
  const wall = useOwned(
    () =>
      new ShapeGeometry(
        faceOf(sectionOf(domeOutline(BRICK)), sectionOf(domeOutline(0)))
      )
  );
  const slurry = useOwned(
    () => new ShapeGeometry(faceOf(sectionOf(slurryOutline())))
  );

  return (
    <group>
      <RoundedBox
        args={[BLOCK.right - BLOCK.left + 0.03, 0.03, BLOCK.back + 0.05]}
        castShadow
        position={[
          (BLOCK.left + BLOCK.right) / 2,
          -0.015,
          -BLOCK.back / 2 + 0.01,
        ]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <Matter of="walnut" />
      </RoundedBox>
      <mesh castShadow geometry={ground} receiveShadow>
        <SurfaceMaterial
          bump={1}
          color={ENERGY_COLORS.soil}
          repeat={[8, 3]}
          roughness={0.96}
          surface="soil"
        />
      </mesh>
      <RoundedBox
        args={[BLOCK.right - BLOCK.left, 0.008, BLOCK.back]}
        castShadow
        position={[
          (BLOCK.left + BLOCK.right) / 2,
          BLOCK.top + 0.004,
          -BLOCK.back / 2,
        ]}
        radius={0.002}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          color={ROAD_COLORS.grass}
          repeat={[10, 4]}
          roughness={0.9}
          surface="grass"
        />
      </RoundedBox>
      <mesh castShadow receiveShadow>
        <Turn arc={BACK} profile={domeOutline(BRICK)} />
        <SurfaceMaterial
          color={BENCH_COLORS.brick}
          repeat={[6, 3]}
          roughness={0.9}
          side={DoubleSide}
          surface="stone"
        />
      </mesh>
      <mesh geometry={wall} position={[0, 0, 0.0004]}>
        <SurfaceMaterial
          color={BENCH_COLORS.brick}
          repeat={[20, 20]}
          roughness={0.9}
          surface="stone"
        />
      </mesh>
      <mesh receiveShadow>
        <Turn arc={BACK} profile={slurryOutline()} />
        <Matter color={ENERGY_COLORS.dungSlurry} of="paint" />
      </mesh>
      <mesh geometry={slurry} position={[0, 0, 0.0006]} receiveShadow>
        <Matter color={ENERGY_COLORS.dungSlurry} of="paint" />
      </mesh>
      <group position={[0, DOME.floor, 0.004]}>
        <Boil
          deep={0.002}
          depth={SLURRY_DEPTH}
          radius={boreAt(SLURRY) - 0.008}
          share={gas}
        />
      </group>
      {Arr.map([FEED_PIPE, OUTLET_PIPE] as const, (pipe) => (
        <mesh castShadow key={Arr.join(Arr.map(pipe[0], String), ":")}>
          <Sweep ends="open" path={pipe} radius={0.009} />
          <Matter color={KITCHEN_COLORS.plate} of="plastic" />
        </mesh>
      ))}
      {Arr.map([INLET, OUTLET], (x) => (
        <group key={x} position={[x, BLOCK.top, -CHAMBER.side / 2 - 0.002]}>
          <RoundedBox
            args={[CHAMBER.side, CHAMBER.high, CHAMBER.side]}
            castShadow
            position={[0, CHAMBER.high / 2, 0]}
            radius={0.003}
            receiveShadow
            smoothness={2}
          >
            <SurfaceMaterial
              color={ENERGY_COLORS.wallPlaster}
              repeat={[2, 1]}
              roughness={0.9}
              surface="concrete"
            />
          </RoundedBox>
          <RoundedBox
            args={[CHAMBER.side - 0.012, 0.002, CHAMBER.side - 0.012]}
            position={[0, CHAMBER.high + 0.001, 0]}
            radius={0.0008}
            smoothness={2}
          >
            <Matter color={ENERGY_COLORS.dungSlurry} of="liquid" />
          </RoundedBox>
        </group>
      ))}
      <mesh castShadow>
        <Sweep path={GAS_PIPE} radius={0.004} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      <Kitchen>
        {flame > 0 ? (
          <Burner count={12} radius={0.014}>
            <Flame
              color={KITCHEN_COLORS.flame}
              tall={0.008 + flame * 0.02}
              wide={0.008}
            />
          </Burner>
        ) : null}
      </Kitchen>
    </group>
  );
}
