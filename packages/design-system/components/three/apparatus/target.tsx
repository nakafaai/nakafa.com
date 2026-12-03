import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { TARGET_COLORS } from "@repo/design-system/lib/material/target";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { RefObject } from "react";
import type { InstancedMesh } from "three";
import { DoubleSide } from "three";

/** The catering tin the launcher is aimed at, in metres: 0.16 m across and 0.24 m tall. */
export const TIN = { height: 0.24, radius: 0.08 } as const;

/** The tin's outline from its base to its lid, with the beads rolled into its wall. */
const TIN_WALL = [
  [0, 0.004],
  [0.074, 0.004],
  [TIN.radius, 0],
  [TIN.radius, 0.012],
  [0.077, 0.018],
  [0.077, 0.066],
  [0.0785, 0.072],
  [0.077, 0.078],
  [0.077, 0.162],
  [0.0785, 0.168],
  [0.077, 0.174],
  [0.077, 0.222],
  [TIN.radius, 0.228],
  [TIN.radius, TIN.height],
  [0.074, TIN.height - 0.004],
  [0, TIN.height - 0.006],
] as const;

/** The tin's paper label, wrapped between its beads. */
const TIN_LABEL = [
  [0.0778, 0.082],
  [0.0778, 0.158],
] as const;

/** The electromagnet's iron core and its two cheeks, from the pole up. */
const CORE = [
  [0, 0],
  [0.07, 0],
  [0.072, 0.002],
  [0.072, 0.012],
  [0.05, 0.014],
  [0.05, 0.12],
  [0.072, 0.122],
  [0.072, 0.132],
  [0.07, 0.134],
  [0.02, 0.134],
  [0.018, 0.19],
  [0, 0.19],
] as const;

/** The copper wound on the core, turn against turn. */
const WINDING = {
  from: [0, 0.019, 0],
  kind: "helix",
  radius: 0.056,
  to: [0, 0.115, 0],
  turns: 12,
} as const;

/** The magnet's lead: from the coil along the arm and down the column. */
const LEAD = [
  [0.06, 0.07, 0.03],
  [0.16, 0.16, 0.045],
  [0.44, 0.215, 0.03],
  [0.84, 0.215, 0.034],
  [0.955, 0.1, 0.045],
  [0.955, -0.7, 0.04],
] as const;

/** The arm that carries the magnet out over the range, from the magnet to the column's clamp. */
const ARM = [
  [-0.09, 0.185, 0],
  [0.97, 0.185, 0],
] as const;

/**
 * A catering tin with its rolled rims, the beads pressed into its wall and a
 * paper label, standing on its base at the origin.
 */
export function Tin() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={TIN_WALL} />
        <SurfaceMaterial
          color={TARGET_COLORS.tin}
          metalness={0.9}
          repeat={[3, 1]}
          roughness={0.28}
          surface="brushed"
        />
      </mesh>
      <mesh castShadow>
        <Turn profile={TIN_LABEL} />
        <SurfaceMaterial
          color={TARGET_COLORS.tinLabel}
          repeat={[2, 1]}
          roughness={0.75}
          side={DoubleSide}
          surface="tissue"
        />
      </mesh>
    </group>
  );
}

/**
 * The stand that holds the tin and lets it go: a heavy foot on the bench, a
 * steel column, an arm that reaches out over the range, and an electromagnet
 * wound with copper whose pole holds the tin's lid until the launcher fires.
 * The magnet's pole is at the origin, facing down, and the column stands
 * further along +x.
 *
 * @param drop - How far below the pole the bench top is, in metres
 */
export function MagnetStand({ drop }: { readonly drop: number }) {
  const column = [
    [0.92, -drop + 0.05, 0],
    [0.92, 0.3, 0],
  ] as const;

  return (
    <group>
      <mesh castShadow>
        <Turn profile={CORE} />
        <SurfaceMaterial
          color={TARGET_COLORS.steel}
          metalness={0.9}
          repeat={[2, 1]}
          roughness={0.35}
          surface="brushed"
        />
      </mesh>
      <mesh castShadow>
        <Sweep ends="round" path={WINDING} radius={0.0045} />
        <SurfaceMaterial
          coat={0.6}
          color={TARGET_COLORS.coil}
          metalness={0.85}
          repeat={[60, 1]}
          roughness={0.3}
          surface="brushed"
        />
      </mesh>
      <mesh castShadow>
        <Sweep ends="round" path={ARM} radius={0.022} />
        <SurfaceMaterial
          color={TARGET_COLORS.steel}
          metalness={0.9}
          repeat={[5, 1]}
          roughness={0.3}
          surface="brushed"
        />
      </mesh>
      <RoundedBox
        args={[0.1, 0.1, 0.1]}
        castShadow
        position={[0.92, 0.185, 0]}
        radius={0.014}
        smoothness={3}
      >
        <SurfaceMaterial
          color={TARGET_COLORS.base}
          metalness={0.7}
          repeat={[1, 1]}
          roughness={0.5}
          surface="cast"
        />
      </RoundedBox>
      <mesh castShadow>
        <Sweep ends={["flat", "round"]} path={column} radius={0.028} />
        <SurfaceMaterial
          color={TARGET_COLORS.steel}
          metalness={0.9}
          repeat={[12, 1]}
          roughness={0.3}
          surface="brushed"
        />
      </mesh>
      <RoundedBox
        args={[0.6, 0.06, 0.5]}
        castShadow
        position={[0.92, -drop + 0.03, 0]}
        radius={0.016}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          color={TARGET_COLORS.base}
          metalness={0.7}
          repeat={[3, 2]}
          roughness={0.55}
          surface="cast"
        />
      </RoundedBox>
      <mesh castShadow>
        <Sweep ends="round" path={LEAD} radius={0.008} />
        <SurfaceMaterial
          color={TARGET_COLORS.barrel}
          repeat={[40, 1]}
          surface="rubber"
        />
      </mesh>
    </group>
  );
}

/**
 * Translucent stroboscopic ghost trails for the falling-target range:
 * instanced ball and tin outlines driven by the caller's refs with zero
 * bare geometries in the lab module.
 */
export function TargetGhosts({
  ballRadius,
  ballsRef,
  count,
  tinsRef,
}: {
  readonly ballRadius: number;
  readonly ballsRef: RefObject<InstancedMesh | null>;
  readonly count: number;
  readonly tinsRef: RefObject<InstancedMesh | null>;
}) {
  return (
    <group>
      <instancedMesh
        args={[undefined, undefined, count]}
        frustumCulled={false}
        ref={ballsRef}
      >
        <sphereGeometry args={[ballRadius, 24, 16]} />
        <meshStandardMaterial
          color={PLOT_COLORS.orange}
          depthWrite={false}
          opacity={0.3}
          roughness={0.6}
          transparent
        />
      </instancedMesh>
      <instancedMesh
        args={[undefined, undefined, count]}
        frustumCulled={false}
        ref={tinsRef}
      >
        <cylinderGeometry args={[TIN.radius, TIN.radius, TIN.height, 28]} />
        <meshStandardMaterial
          color={TARGET_COLORS.tin}
          depthWrite={false}
          metalness={0.5}
          opacity={0.24}
          roughness={0.4}
          transparent
        />
      </instancedMesh>
    </group>
  );
}
