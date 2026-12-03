import type { Blade } from "@repo/design-system/components/three/flora/blade";
import { Blobs } from "@repo/design-system/components/three/flora/blobs";
import { Foliage } from "@repo/design-system/components/three/flora/foliage";
import { PeaPod } from "@repo/design-system/components/three/flora/legume";
import {
  buildSievePlate,
  buildVascular,
} from "@repo/design-system/components/three/flora/vascular";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BOTANY_COLORS } from "@repo/design-system/lib/material/botany";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import type { BufferGeometry } from "three";
import { DoubleSide } from "three";

/** The source leaf at the top of the stem: broad, toothed and veined. */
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

/** Where the source leaf is, as the numbers that place one leaf. */
const LEAVES = [0.02, 1.24, 0, 0.9, 0.38, 0.22, -0.36, 0.92, -0.1, 0.6, 0.5];

/** The companion cells, one beside each sieve-tube element: dense, narrow and alive. */
const COMPANIONS = [
  ...[0.24, 0.97, 0.02, 0.15, 0.44, 0.15, 0.4],
  ...[0.24, 0.47, 0.02, 0.15, 0.46, 0.15, 0.7],
];

/** The nucleus of each companion cell; a sieve tube has none and lives on its neighbour's. */
const NUCLEI = [
  ...[0.25, 1.0, 0.07, 0.075, 0.1, 0.075, 0.3],
  ...[0.25, 0.5, 0.07, 0.075, 0.1, 0.075, 0.6],
];

/** A sieve plate: the end wall between two sieve-tube elements, pierced by real pores the sap runs through. */
function useSievePlate() {
  const plate = useMemo(buildSievePlate, []);
  useEffect(() => () => plate.dispose(), [plate]);
  return plate;
}

/** The stem cut open along its length, its xylem vessel and the strands that join companion cell to sieve tube. */
function useStem() {
  const stem = useMemo(buildVascular, []);
  useEffect(
    () => () => {
      Arr.forEach(
        [
          stem.bare,
          stem.bark,
          stem.lower,
          stem.lowerLinks,
          stem.roots,
          stem.rootstock,
          stem.spiral,
          stem.upper,
          stem.upperLinks,
          stem.vessel,
        ],
        (solid) => solid.dispose()
      );
    },
    [stem]
  );
  return stem;
}

/** The living, sap-filled wall of a sieve-tube element, seen through from the cut. */
function TubeSkin() {
  return (
    <meshPhysicalMaterial
      clearcoat={0.6}
      clearcoatRoughness={0.2}
      color={FLORA_COLORS.phloemPale}
      opacity={0.8}
      roughness={0.3}
      side={DoubleSide}
      transparent
    />
  );
}

function SieveLinks({ geometry }: { readonly geometry: BufferGeometry }) {
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial
        color={BOTANY_COLORS.sucroseGold}
        roughness={0.35}
      />
    </mesh>
  );
}

/**
 * A stem cut open along its length to show how sugar travels: a sieve tube
 * of two elements joined end to end through a sieve plate of real pores,
 * the companion cell that keeps each element alive, the xylem vessel beside
 * them, the leaf that loads the sugar and the storage organ that takes it.
 * With the bark ringed, the lower element is gone and bare wood shows, and
 * the element above the ring swells with the sap it can no longer pass on.
 *
 * @param bulgeScale - How far the element above the ring has swollen
 * @param ringed - Whether a ring of bark has been removed
 */
export function PhloemVascularBundle({
  bulgeScale,
  ringed,
}: {
  readonly bulgeScale: number;
  readonly ringed: boolean;
}) {
  const stem = useStem();
  const plate = useSievePlate();
  const intact = !ringed;

  return (
    <group>
      <mesh castShadow geometry={stem.bark} receiveShadow>
        <SurfaceMaterial
          bump={1}
          color={FLORA_COLORS.barkGrey}
          repeat={[4, 1]}
          roughness={0.95}
          side={DoubleSide}
          surface="bark"
        />
      </mesh>

      {/* The xylem vessel beside the phloem: water in a tube braced by a spiral of lignin */}
      <mesh geometry={stem.vessel}>
        <meshPhysicalMaterial
          clearcoat={0.85}
          color={BOTANY_COLORS.waterBlue}
          opacity={0.5}
          roughness={0.14}
          transparent
        />
      </mesh>
      <mesh castShadow geometry={stem.spiral}>
        <SurfaceMaterial
          bump={0.4}
          color={FLORA_COLORS.ligninRing}
          repeat={[80, 1]}
          roughness={0.6}
          surface="wood"
        />
      </mesh>

      {/* The sieve-tube element above the plate, which swells when the bark is ringed */}
      <mesh
        castShadow
        geometry={stem.upper}
        scale={[bulgeScale, 1, bulgeScale]}
      >
        <TubeSkin />
      </mesh>
      <mesh castShadow geometry={plate} position={[0, 0.72, 0]}>
        <SurfaceMaterial
          bump={0.3}
          coat={0.3}
          color={BOTANY_COLORS.sievePlate}
          repeat={[2, 2]}
          roughness={0.5}
          surface="tissue"
        />
      </mesh>

      {/* Below the plate: the next element, or bare wood where the bark was ringed */}
      {intact ? (
        <group>
          <mesh castShadow geometry={stem.lower}>
            <TubeSkin />
          </mesh>
          <mesh castShadow geometry={plate} position={[0, 0.21, 0]}>
            <SurfaceMaterial
              bump={0.3}
              coat={0.3}
              color={BOTANY_COLORS.sievePlate}
              repeat={[2, 2]}
              roughness={0.5}
              surface="tissue"
            />
          </mesh>
        </group>
      ) : (
        <mesh castShadow geometry={stem.bare}>
          <SurfaceMaterial
            bump={0.6}
            color={FLORA_COLORS.woodEarly}
            repeat={[2, 3]}
            roughness={0.75}
            surface="wood"
          />
        </mesh>
      )}

      {/* Companion cells, their nuclei and the strands that join them to the sieve tube */}
      <Blobs
        blobs={intact ? COMPANIONS : Arr.take(COMPANIONS, 7)}
        deep={FLORA_COLORS.phloemDeep}
        gloss={0.6}
        shape="pill"
        sun={FLORA_COLORS.phloemPale}
      />
      <Blobs
        blobs={intact ? NUCLEI : Arr.take(NUCLEI, 7)}
        deep={FLORA_COLORS.nucleusStain}
        gloss={0.7}
        shape="ball"
        sun={FLORA_COLORS.nucleusStain}
      />
      <SieveLinks geometry={stem.upperLinks} />
      {intact ? <SieveLinks geometry={stem.lowerLinks} /> : null}

      <Foliage
        blade={LEAF}
        deep={FLORA_COLORS.leafDeep}
        leaves={LEAVES}
        sun={FLORA_COLORS.leafSun}
        sway={0.04}
      />

      {/* The developing pod is a sink fed by a lower branch. */}
      <group position={[0.38, 0.23, 0.07]} rotation={[0.4, 0.16, 0.18]}>
        <PeaPod />
      </group>
      <mesh castShadow geometry={stem.rootstock} receiveShadow>
        <SurfaceMaterial color={FLORA_COLORS.rootSkin} surface="bark" />
      </mesh>
      <mesh castShadow geometry={stem.roots}>
        <meshPhysicalMaterial
          clearcoat={0.3}
          color={FLORA_COLORS.rootHair}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}
