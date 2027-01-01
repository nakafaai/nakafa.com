import { Billboard } from "@react-three/drei";
import { getColor } from "@repo/design-system/lib/color";

/** The light ring, and the dark edge on both its sides, so it reads over cloud, sea and black space alike. */
const LIGHT = getColor("SLATE", 50);
const EDGE = getColor("SLATE", 800);

/** How thick the light ring is, and the dark edge it lies on, as shares of its radius. */
const BAND = 0.12;
const EDGE_BAND = 0.26;

/** How much of the dark edge shows under the light ring. */
const EDGE_OPACITY = 0.6;

/** Round enough that the ring never shows a corner. */
const SIDES = 64;

/** Draw order of the teaching layer: over the trails, under the vectors, the edge first. */
const EDGE_ORDER = 29;
const LIGHT_ORDER = 29.5;

/** Flat ink drawn over the place: unlit, never hidden, never hiding what comes later. */
const INK = {
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
  transparent: true,
} as const;

/**
 * A light ring of the teaching layer round a thing that is small beside its
 * scene, such as a satellite beside the Earth: it faces the camera wherever
 * the camera turns and is drawn over the place, so it marks the thing over
 * cloud, sea or black space, and even while the thing passes behind the body
 * it circles. A thin dark edge on both sides keeps it apart from a bright
 * ground. The thing itself shows through the open middle.
 *
 * @param radius - How far the ring stands from the middle of the thing, in scene units
 */
export function OverlayHalo({ radius }: { readonly radius: number }) {
  return (
    <Billboard>
      <mesh renderOrder={EDGE_ORDER}>
        <ringGeometry
          args={[
            radius * (1 - EDGE_BAND / 2),
            radius * (1 + EDGE_BAND / 2),
            SIDES,
          ]}
        />
        <meshBasicMaterial {...INK} color={EDGE} opacity={EDGE_OPACITY} />
      </mesh>
      <mesh renderOrder={LIGHT_ORDER}>
        <ringGeometry
          args={[radius * (1 - BAND / 2), radius * (1 + BAND / 2), SIDES]}
        />
        <meshBasicMaterial {...INK} color={LIGHT} opacity={1} />
      </mesh>
    </Billboard>
  );
}
