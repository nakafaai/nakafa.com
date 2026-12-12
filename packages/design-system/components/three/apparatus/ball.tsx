import { Matter } from "@repo/design-system/components/three/matter/material";
import type { RefObject } from "react";
import type { InstancedMesh } from "three";

/** How finely a ball is drawn around and from pole to pole: round at any size the camera shows it. */
const SEGMENTS = [48, 32] as const;

/** How finely a strobe image is drawn: a faint image needs less. */
const GHOST_SEGMENTS = [24, 16] as const;

/**
 * A moulded rubber ball in a colour, `radius` metres round, with the satin
 * sheen and fine pebbling of a real one. It is drawn with its middle at the
 * origin of its group.
 *
 * @param color - The rubber's colour, which a lab ties to its legend
 * @param radius - The ball's radius, in metres
 */
export function Ball({
  color,
  radius,
}: {
  readonly color: string;
  readonly radius: number;
}) {
  return (
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[radius, ...SEGMENTS]} />
      <Matter color={color} of="rubber" />
    </mesh>
  );
}

/**
 * The faint images a strobe leaves of a moving ball, one at each flash: up
 * to `count` see-through balls of `radius` in the ball's colour, which the
 * lab places through `images` and shows as many of as have flashed. They
 * cost one draw call however many there are.
 *
 * @param color - The ball's colour
 * @param count - The most images one run leaves
 * @param images - The instanced images, which the lab places on each flash
 * @param radius - The ball's radius, in metres
 */
export function Strobe({
  color,
  count,
  images,
  radius,
}: {
  readonly color: string;
  readonly count: number;
  readonly images: RefObject<InstancedMesh | null>;
  readonly radius: number;
}) {
  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      frustumCulled={false}
      ref={images}
    >
      <sphereGeometry args={[radius, ...GHOST_SEGMENTS]} />
      <meshStandardMaterial
        color={color}
        depthWrite={false}
        opacity={0.32}
        roughness={0.6}
        transparent
      />
    </instancedMesh>
  );
}
