import { Turn } from "@repo/design-system/components/three/form/part";
import { getColor } from "@repo/design-system/lib/color";
import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";

type Place = readonly [number, number, number];

const UP = new Vector3(0, 1, 0);

/** A shaft and a head one unit thick and one unit long, as outlines turned about the vector's line. */
const SHAFT = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;
const HEAD = [
  [0, 0],
  [1, 0],
  [0, 1],
] as const;

/** The dark rim round the ink, so the vector keeps its edge over cloud, sea or a bright wall. */
const RIM = getColor("SLATE", 800);

/** How much wider the rim stands than the ink, and how much of it shows. */
const RIM_SPREAD = 1.45;
const RIM_OPACITY = 0.55;

/** How the head stands to the shaft: as wide as this many shafts, as long as this many. */
const HEAD_WIDE = 2.8;
const HEAD_LONG = 7;

/** Draw order of the teaching layer: after every part of the place, the rim first. */
const RIM_ORDER = 30;
const INK_ORDER = 31;

/**
 * One layer of the vector, the rim or the ink: a shaft and a head in flat
 * colour that ignore the depth of the scene and take no light.
 */
function Layer({
  color,
  head,
  length,
  opacity,
  order,
  spread,
  thick,
}: {
  readonly color: string;
  readonly head: number;
  readonly length: number;
  readonly opacity: number;
  readonly order: number;
  readonly spread: number;
  readonly thick: number;
}) {
  return (
    <>
      <mesh
        renderOrder={order}
        scale={[thick * spread, length - head, thick * spread]}
      >
        <Turn profile={SHAFT} />
        <meshBasicMaterial
          color={color}
          depthTest={false}
          depthWrite={false}
          opacity={opacity}
          toneMapped={false}
          transparent
        />
      </mesh>
      <mesh
        position={[0, length - head, 0]}
        renderOrder={order}
        scale={[thick * HEAD_WIDE * spread, head, thick * HEAD_WIDE * spread]}
      >
        <Turn profile={HEAD} />
        <meshBasicMaterial
          color={color}
          depthTest={false}
          depthWrite={false}
          opacity={opacity}
          toneMapped={false}
          transparent
        />
      </mesh>
    </>
  );
}

/**
 * A vector of the teaching layer: a solid arrow from `from` to `to` drawn
 * over the scene in flat ink with a dark rim, so no planet, wall or hull ever
 * hides part of it and it reads the same in light and dark. It casts no
 * shadow and takes no light, because it is a mark on the picture, not a thing
 * in the place. A vector too short to see is not drawn.
 *
 * @param color - The ink, which the lab ties to the value in its readout
 * @param from - Where the vector starts: on the object it describes
 * @param thick - The radius of the shaft, in scene units
 * @param to - Where its tip ends
 */
export function OverlayVector({
  color,
  from,
  thick,
  to,
}: {
  readonly color: string;
  readonly from: Place;
  readonly thick: number;
  readonly to: Place;
}) {
  const { length, turn } = useMemo(() => {
    const span = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    return {
      length: span.length(),
      turn: new Quaternion().setFromUnitVectors(UP, span.normalize()),
    };
  }, [from, to]);
  const head = Math.min(thick * HEAD_LONG, length * 0.5);

  if (length < thick * 2) {
    return null;
  }

  return (
    <group position={from} quaternion={turn}>
      <Layer
        color={RIM}
        head={head}
        length={length}
        opacity={RIM_OPACITY}
        order={RIM_ORDER}
        spread={RIM_SPREAD}
        thick={thick}
      />
      <Layer
        color={color}
        head={head}
        length={length}
        opacity={1}
        order={INK_ORDER}
        spread={1}
        thick={thick}
      />
    </group>
  );
}
