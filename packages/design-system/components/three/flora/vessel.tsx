import type { Blade } from "@repo/design-system/components/three/flora/blade";
import {
  BORE,
  buildConduit,
  buildGuards,
  buildLignin,
  buildVaporTexture,
  CROWN,
} from "@repo/design-system/components/three/flora/conduit";
import { Foliage } from "@repo/design-system/components/three/flora/foliage";
import { Soil } from "@repo/design-system/components/three/flora/soil";
import { Turn } from "@repo/design-system/components/three/form/part";
import { LiquidMaterial } from "@repo/design-system/components/three/physical";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BOTANY_COLORS } from "@repo/design-system/lib/material/botany";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";

/** One leaf of the shoot the vessel feeds: broad, toothed and veined. */
const LEAF: Blade = {
  arch: 0.24,
  columns: 8,
  fold: 0.24,
  length: 1,
  outline: "ovate",
  relief: 0.03,
  rows: 14,
  teeth: 12,
  veins: 8,
  wave: 0.14,
  width: 0.58,
};

/** The two leaves at the top of the stem, as the numbers that place a leaf each. */
const LEAVES = [
  ...[-0.03, CROWN, 0.02, -0.93, 0.34, 0.14, 0.33, 0.94, -0.05, 0.62, 0.3],
  ...[
    0.03,
    CROWN + 0.02,
    0.02,
    0.92,
    0.36,
    0.16,
    -0.35,
    0.93,
    -0.06,
    0.58,
    0.8,
  ],
];

/** The woody stem cut open along its length: the back half of its bark, and the pale sapwood inside it. */
function useStem() {
  const stem = useMemo(buildConduit, []);
  useEffect(
    () => () => {
      stem.bark.dispose();
      stem.roots.dispose();
      stem.wood.dispose();
    },
    [stem]
  );
  return stem;
}

/**
 * The lignin a vessel lays inside its wall as it matures, from the oldest
 * part at the foot up: separate rings, then a spiral, then a wall that is
 * solid but for its pits. Rings and spiral let a young vessel stretch.
 */
function useLignin() {
  const lignin = useMemo(buildLignin, []);
  useEffect(
    () => () => {
      lignin.spiral.dispose();
      Arr.forEach(lignin.rings, (ring) => ring.dispose());
    },
    [lignin]
  );
  return lignin;
}

/** A pair of guard cells on the leaf: two bent sausages that part to leave a pore between them. */
function useGuards() {
  const guards = useMemo(buildGuards, []);
  useEffect(() => () => guards.dispose(), [guards]);
  return guards;
}

/** A translucent plume above the open guard cells. */
function TranspirationVapor() {
  const map = useMemo(buildVaporTexture, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite position={[0.035, 0.18, 0]} scale={[0.23, 0.34, 1]}>
      <spriteMaterial
        color={BOTANY_COLORS.vaporMist}
        depthWrite={false}
        map={map}
        opacity={0.56}
        transparent
      />
    </sprite>
  );
}

/**
 * A woody stem cut open along its length to show one xylem vessel: a dead,
 * hollow tube held open by lignin (rings, a spiral, then a pitted wall), the
 * unbroken column of water inside it with its meniscus, the roots that take
 * the water up from moist soil, and the leaves whose open stomata let it go.
 *
 * @param columnHeight - How high the water stands in the vessel
 * @param reachesTop - Whether the water reaches the leaves and leaves them as vapour
 */
export function XylemVesselCutaway({
  columnHeight,
  reachesTop,
}: {
  readonly columnHeight: number;
  readonly reachesTop: boolean;
}) {
  const stem = useStem();
  const lignin = useLignin();
  const guards = useGuards();
  const level = 0.18 + columnHeight;
  const radius = BORE - 0.012;
  const waterProfile = [
    [0, 0.18],
    [radius, 0.18],
    [radius, level + 0.002],
    [radius - 0.003, level + 0.0005],
    [radius - 0.006, level],
    [0, level],
  ] as const;

  return (
    <group>
      <Soil count={900} heap={0.13} radius={0.62} seed={11} wet={0.9} />
      <mesh castShadow geometry={stem.roots} receiveShadow>
        <SurfaceMaterial
          bump={0.8}
          color={FLORA_COLORS.rootSkin}
          repeat={[2, 2]}
          roughness={0.8}
          surface="bark"
        />
      </mesh>
      <mesh castShadow geometry={stem.bark} receiveShadow>
        <SurfaceMaterial
          bump={1}
          color={FLORA_COLORS.barkGrey}
          repeat={[3, 1]}
          roughness={0.95}
          side={DoubleSide}
          surface="bark"
        />
      </mesh>
      <mesh geometry={stem.wood} receiveShadow>
        <SurfaceMaterial
          bump={0.5}
          color={FLORA_COLORS.woodEarly}
          repeat={[2, 5]}
          roughness={0.75}
          side={DoubleSide}
          surface="wood"
        />
      </mesh>

      {/* The lignin of the vessel wall: rings at the foot, a spiral, then pits */}
      {Arr.map(lignin.rings, (ring) => (
        <mesh castShadow geometry={ring} key={ring.uuid}>
          <SurfaceMaterial
            bump={0.4}
            color={FLORA_COLORS.ligninRing}
            repeat={[8, 1]}
            roughness={0.6}
            surface="wood"
          />
        </mesh>
      ))}
      <mesh castShadow geometry={lignin.spiral}>
        <SurfaceMaterial
          bump={0.4}
          color={FLORA_COLORS.ligninRing}
          repeat={[60, 1]}
          roughness={0.6}
          surface="wood"
        />
      </mesh>
      {Arr.map(lignin.pits, (pit) => (
        <mesh
          key={pit.id}
          position={pit.place}
          rotation={[0, Math.PI / 2 - pit.turn, 0]}
          scale={[1.5, 1, 1]}
        >
          <torusGeometry args={[0.014, 0.005, 8, 20]} />
          <SurfaceMaterial
            color={FLORA_COLORS.ligninRing}
            repeat={[2, 1]}
            roughness={0.6}
            surface="wood"
          />
        </mesh>
      ))}

      {/* The unbroken column of water with its meniscus */}
      <mesh>
        <Turn profile={waterProfile} />
        <LiquidMaterial color={BOTANY_COLORS.waterBlue} opacity={0.72} />
      </mesh>

      <Foliage
        blade={LEAF}
        deep={FLORA_COLORS.leafDeep}
        leaves={LEAVES}
        sun={FLORA_COLORS.leafSun}
        sway={0.04}
      />
      <group position={[0.2, CROWN + 0.093, 0.07]} rotation={[0, 0, 0.36]}>
        <mesh castShadow geometry={guards}>
          <SurfaceMaterial
            bump={0.4}
            coat={0.4}
            color={FLORA_COLORS.guardDeep}
            repeat={[1, 2]}
            roughness={0.5}
            surface="tissue"
          />
        </mesh>
        {reachesTop ? <TranspirationVapor /> : null}
      </group>
    </group>
  );
}
