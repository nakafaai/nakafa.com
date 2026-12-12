import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { Array as Arr } from "effect";

/** How high the pier's deck stands over the water, and how thick its slab is, in metres. */
const DECK = 1.8;
const SLAB = 0.9;

/** The pier head: how far it runs back from its berth and how wide it is, in metres. */
const HEAD = { long: 14, wide: 26 } as const;

/** How wide the causeway behind the head is, in metres. */
const CAUSEWAY = 8;

/** How deep the piles run under the water, and how far apart they stand, in metres. */
const PILE_FOOT = -4;
const PILE_STEP = 7;

/** Where the bollards stand along the berth, across the head, in metres. */
const BOLLARDS = [-10, -5, 0, 5, 10] as const;

/** A slab of concrete on the pier, its top at the deck. */
function Slab({
  long,
  wide,
  x,
}: {
  readonly long: number;
  readonly wide: number;
  readonly x: number;
}) {
  return (
    <mesh castShadow position={[x, DECK - SLAB / 2, 0]} receiveShadow>
      <boxGeometry args={[long, SLAB, wide]} />
      <SurfaceMaterial
        color={MARINE_COLORS.concrete}
        repeat={[long / 3, wide / 3]}
        roughness={0.9}
        surface="concrete"
      />
    </mesh>
  );
}

/**
 * The ferry pier of a small harbour at real size, in metres: a concrete pier
 * head on piles with a rubber fender and a yellow safety edge along its
 * berth, bollards to moor to, a waiting shelter and a harbour light, and a
 * causeway running back from it to the shore. Its origin is the middle of
 * the berth at the water's level; the berth faces +x and the causeway runs
 * toward -x, so a ferry leaves it heading +x.
 *
 * @param reach - How far the causeway runs back from the head, in metres
 */
export function Pier({ reach }: { readonly reach: number }) {
  const piles = [
    ...Arr.flatMap(Arr.range(0, 2), (row) =>
      Arr.map(
        Arr.range(0, 4),
        (column) =>
          [
            -1 - row * 6,
            -HEAD.wide / 2 + 1 + column * ((HEAD.wide - 2) / 4),
          ] as const
      )
    ),
    ...Arr.flatMap(
      Arr.range(1, Math.max(1, Math.floor(reach / PILE_STEP))),
      (step) =>
        Arr.map(
          [-1, 1],
          (side) =>
            [
              -HEAD.long - step * PILE_STEP,
              side * (CAUSEWAY / 2 - 0.8),
            ] as const
        )
    ),
  ];

  return (
    <group>
      <Slab long={HEAD.long} wide={HEAD.wide} x={-HEAD.long / 2} />
      <Slab long={reach} wide={CAUSEWAY} x={-HEAD.long - reach / 2} />
      <mesh position={[-0.25, DECK - 0.45, 0]}>
        <boxGeometry args={[0.5, 0.9, HEAD.wide]} />
        <meshStandardMaterial color={MARINE_COLORS.band} roughness={0.85} />
      </mesh>
      <mesh position={[-0.7, DECK + 0.01, 0]}>
        <boxGeometry args={[0.5, 0.02, HEAD.wide - 0.4]} />
        <meshStandardMaterial color={MARINE_COLORS.quayEdge} roughness={0.7} />
      </mesh>
      {Arr.map(piles, ([x, z]) => (
        <mesh
          key={`${x}:${z}`}
          position={[x, (DECK - SLAB + PILE_FOOT) / 2, z]}
        >
          <cylinderGeometry args={[0.35, 0.35, DECK - SLAB - PILE_FOOT, 10]} />
          <SurfaceMaterial
            color={MARINE_COLORS.concrete}
            repeat={[1, 2]}
            roughness={0.95}
            surface="concrete"
            wet
          />
        </mesh>
      ))}
      {Arr.map(BOLLARDS, (z) => (
        <mesh castShadow key={z} position={[-1.6, DECK + 0.35, z]}>
          <cylinderGeometry args={[0.28, 0.32, 0.7, 12]} />
          <meshStandardMaterial
            color={MARINE_COLORS.bollard}
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>
      ))}
      <group position={[-9, DECK, -7.5]}>
        <mesh castShadow position={[0, 1.5, 0]} receiveShadow>
          <boxGeometry args={[6, 3, 5]} />
          <SurfaceMaterial
            color={MARINE_COLORS.housing}
            repeat={[2, 1]}
            roughness={0.6}
            surface="paint"
          />
        </mesh>
        <mesh castShadow position={[0, 3.1, 0]}>
          <boxGeometry args={[6.8, 0.2, 5.8]} />
          <meshStandardMaterial color={MARINE_COLORS.funnel} roughness={0.6} />
        </mesh>
      </group>
      <group position={[-2.5, DECK, HEAD.wide / 2 - 2.5]}>
        <mesh castShadow position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.45, 0.6, 4.4, 14]} />
          <SurfaceMaterial
            color={MARINE_COLORS.roof}
            repeat={[1, 2]}
            roughness={0.5}
            surface="paint"
          />
        </mesh>
        <mesh position={[0, 4.75, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.7, 14]} />
          <SurfaceMaterial
            color={MARINE_COLORS.float}
            glow={MARINE_COLORS.float}
            repeat={[1, 1]}
            roughness={0.3}
            shine={0.9}
            surface="plastic"
          />
        </mesh>
      </group>
    </group>
  );
}
