import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Array as Arr } from "effect";
import { useMemo } from "react";
import { Shape, Vector2 } from "three";

/**
 * The stock's side outline in metres, from the top of the butt round to its
 * toe: the comb under the cheek, the wrist and pistol grip, the magazine
 * well and the fore-end under the barrel.
 */
const STOCK = [
  [0.012, 0.05],
  [0.26, 0.036],
  [0.34, 0.02],
  [0.96, 0.012],
  [0.975, -0.004],
  [0.96, -0.022],
  [0.56, -0.03],
  [0.47, -0.032],
  [0.43, -0.07],
  [0.385, -0.072],
  [0.37, -0.03],
  [0.32, -0.026],
  [0.012, -0.082],
] as const;

/** How wide the stock is across, and how far its edges are rounded, in metres. */
const STOCK_CUT = {
  bevelEnabled: true,
  bevelSegments: 3,
  bevelSize: 0.006,
  bevelThickness: 0.006,
  curveSegments: 6,
  depth: 0.03,
} as const;

/** How high the bore runs above the middle of the butt pad, in metres. */
export const BORE = 0.028;

/** Where the muzzle stands along the rifle from the butt pad, in metres. */
export const MUZZLE = 1.12;

/** The barrel from the receiver to the muzzle, tapering toward the muzzle. */
const BARREL = [
  [0.58, BORE, 0],
  [MUZZLE, BORE, 0],
] as const;

/** The receiver round the bolt, over the wrist and the magazine well. */
const RECEIVER = [
  [0.36, BORE, 0],
  [0.6, BORE, 0],
] as const;

/** The bolt handle out to the right of the receiver, ending in its knob. */
const BOLT = [
  [0.47, BORE, 0.012],
  [0.465, BORE - 0.02, 0.05],
] as const;

/** A rifle bullet's outline from its base up to its tip, as radius and height, in metres. */
const BULLET = [
  [0, 0],
  [0.0034, 0],
  [0.0039, 0.003],
  [0.0039, 0.013],
  [0.0032, 0.021],
  [0.0016, 0.027],
  [0, 0.03],
] as const;

/**
 * A copper-jacketed rifle bullet at real size, about 3 cm long, its base at
 * the origin and its tip pointing along +x.
 */
export function Bullet() {
  return (
    <mesh castShadow rotation={[0, 0, -Math.PI / 2]}>
      <Turn profile={BULLET} />
      <Matter finish="polished" of="copper" />
    </mesh>
  );
}

/**
 * A bolt-action hunting rifle at real size, in metres, about 1.1 m long:
 * an oiled walnut stock with a rubber butt pad, a blued steel receiver and
 * tapering barrel, the bolt handle on the right and a trigger in its guard.
 * The butt pad's middle is the origin, the bore runs along +x at `BORE`
 * above it, and its right side faces +z.
 */
export function Rifle() {
  const shape = useMemo(
    () => new Shape(Arr.map(STOCK, ([x, y]) => new Vector2(x, y))),
    []
  );

  return (
    <group>
      <mesh castShadow position={[0, 0, -STOCK_CUT.depth / 2]}>
        <extrudeGeometry args={[shape, STOCK_CUT]} />
        <Matter of="walnut" />
      </mesh>
      <RoundedBox
        args={[0.022, 0.138, 0.046]}
        position={[0.003, -0.016, 0]}
        radius={0.008}
        smoothness={3}
      >
        <Matter of="rubber" />
      </RoundedBox>
      <mesh castShadow>
        <Sweep ends="round" path={RECEIVER} radius={0.0165} />
        <Matter finish="polished" of="steel" />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="flat"
          path={BARREL}
          radius={[
            [0, 0.0125],
            [0.2, 0.0105],
            [1, 0.0085],
          ]}
        />
        <Matter finish="polished" of="steel" />
      </mesh>
      <mesh castShadow>
        <Sweep ends={["flat", "round"]} path={BOLT} radius={0.0045} />
        <Matter finish="polished" of="steel" />
      </mesh>
      <mesh position={[0.465, BORE - 0.02, 0.05]}>
        <sphereGeometry args={[0.009, 16, 12]} />
        <Matter finish="polished" of="steel" />
      </mesh>
      <mesh position={[0.42, -0.035, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.022, 0.003, 8, 24, Math.PI]} />
        <Matter finish="cast" of="steel" />
      </mesh>
      <mesh position={[0.418, -0.03, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.004, 0.022, 0.006]} />
        <Matter finish="polished" of="steel" />
      </mesh>
    </group>
  );
}
