import { useFrame } from "@react-three/fiber";
import { Turn } from "@repo/design-system/components/three/form/part";
import { getColor } from "@repo/design-system/lib/color";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import { Vector3 } from "three";

type Place = readonly [number, number, number];

/** A place that stays, or a getter for one that moves, read on every frame. */
type Where = Place | (() => Place);

const UP = new Vector3(0, 1, 0);

/** Scratch vectors every vector reuses within its own frame, so none allocates. */
const FOOT = new Vector3();
const SPAN = new Vector3();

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

/** Reads a place that stays or one that moves. */
function read(where: Where) {
  return typeof where === "function" ? where() : where;
}

/** Sizes one layer of a vector, the rim or the ink: its shaft `wide` and `long`, its head `head` long on top. */
function shape(
  shaft: Mesh | null | undefined,
  cap: Mesh | null | undefined,
  wide: number,
  long: number,
  head: number
) {
  shaft?.scale.set(wide, long, wide);
  cap?.position.set(0, long, 0);
  cap?.scale.set(wide * HEAD_WIDE, head, wide * HEAD_WIDE);
}

/** The flat ink of one layer of the vector, which ignores the depth of the scene and takes no light. */
function Ink({
  color,
  opacity,
}: {
  readonly color: string;
  readonly opacity: number;
}) {
  return (
    <meshBasicMaterial
      color={color}
      depthTest={false}
      depthWrite={false}
      opacity={opacity}
      toneMapped={false}
      transparent
    />
  );
}

/**
 * A vector of the teaching layer: a solid arrow from `from` to `to` drawn
 * over the scene in flat ink with a dark rim, so no planet, wall or hull ever
 * hides part of it and it reads the same in light and dark. It casts no
 * shadow and takes no light, because it is a mark on the picture, not a thing
 * in the place. Either end may be a getter, read on every frame, for a
 * vector that follows what it describes; nothing is allocated as it moves. A
 * vector too short to see is not drawn.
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
  readonly from: Where;
  readonly thick: number;
  readonly to: Where;
}) {
  const pose = useRef<Group>(null);
  const shafts = useRef<(Mesh | null)[]>([]);
  const heads = useRef<(Mesh | null)[]>([]);

  useFrame(() => {
    const group = pose.current;
    if (group === null) {
      return;
    }
    const foot = read(from);
    const tip = read(to);
    FOOT.set(foot[0], foot[1], foot[2]);
    SPAN.set(tip[0], tip[1], tip[2]).sub(FOOT);
    const length = SPAN.length();
    group.visible = length >= thick * 2;
    if (!group.visible) {
      return;
    }
    const head = Math.min(thick * HEAD_LONG, length * 0.5);
    group.position.copy(FOOT);
    group.quaternion.setFromUnitVectors(UP, SPAN.divideScalar(length));
    const shaft = length - head;
    shape(shafts.current[0], heads.current[0], thick * RIM_SPREAD, shaft, head);
    shape(shafts.current[1], heads.current[1], thick, shaft, head);
  });

  return (
    <group ref={pose} visible={false}>
      <mesh
        ref={(mesh) => {
          shafts.current[0] = mesh;
        }}
        renderOrder={RIM_ORDER}
      >
        <Turn profile={SHAFT} />
        <Ink color={RIM} opacity={RIM_OPACITY} />
      </mesh>
      <mesh
        ref={(mesh) => {
          heads.current[0] = mesh;
        }}
        renderOrder={RIM_ORDER}
      >
        <Turn profile={HEAD} />
        <Ink color={RIM} opacity={RIM_OPACITY} />
      </mesh>
      <mesh
        ref={(mesh) => {
          shafts.current[1] = mesh;
        }}
        renderOrder={INK_ORDER}
      >
        <Turn profile={SHAFT} />
        <Ink color={color} opacity={1} />
      </mesh>
      <mesh
        ref={(mesh) => {
          heads.current[1] = mesh;
        }}
        renderOrder={INK_ORDER}
      >
        <Turn profile={HEAD} />
        <Ink color={color} opacity={1} />
      </mesh>
    </group>
  );
}
