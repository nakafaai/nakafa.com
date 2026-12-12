import { useFrame } from "@react-three/fiber";
import {
  trailDrawn,
  trailRibbon,
} from "@repo/design-system/components/three/overlay/ribbon";
import { useEffect, useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";

/** A place on the ground: across and along, in scene units. */
type Place = readonly [x: number, z: number];

/** Draw order of the teaching layer's trails: over the place, under its vectors. */
const ORDER = 28;

/**
 * A trail of the teaching layer over a map of the ground: a flat ribbon in
 * flat ink along `path`, drawn over the place so no roof or tree hides it,
 * as far along as `reached` says the moving thing has gone. A route laid
 * out ahead of time is the same trail with `reached` past its end and a
 * lower `opacity`, and a trail with a lower `opacity` draws under one in full
 * ink, so the way travelled always lies over the route. It moves nothing
 * per frame but its draw range.
 *
 * @param color - The ink, which the lab ties to the value in its readout
 * @param path - The places the trail passes on the ground, x and z
 * @param width - How wide the ribbon is, in scene units
 * @param reached - Getter for how far along the path the trail is drawn now
 * @param opacity - How much of the ink shows, 1 when not named
 * @param height - How high over the ground the ribbon lies
 */
export function OverlayTrail({
  color,
  height = 0,
  opacity = 1,
  path,
  reached,
  width,
}: {
  readonly color: string;
  readonly height?: number;
  readonly opacity?: number;
  readonly path: readonly Place[];
  readonly reached: () => number;
  readonly width: number;
}) {
  const { along, geometry } = useMemo(() => {
    const ribbon = trailRibbon(path, width);
    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new BufferAttribute(ribbon.positions, 3));
    mesh.setIndex(ribbon.indices);
    mesh.computeBoundingSphere();
    return { along: ribbon.along, geometry: mesh };
  }, [path, width]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    geometry.setDrawRange(0, trailDrawn(along, reached()));
  });

  return (
    <mesh
      frustumCulled={false}
      geometry={geometry}
      position={[0, height, 0]}
      renderOrder={opacity < 1 ? ORDER - 1 : ORDER}
    >
      <meshBasicMaterial
        color={color}
        depthTest={false}
        depthWrite={false}
        opacity={opacity}
        toneMapped={false}
        transparent
      />
    </mesh>
  );
}
