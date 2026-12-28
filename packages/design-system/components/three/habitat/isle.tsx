import { isletGeometry } from "@repo/design-system/components/three/habitat/islet";
import { useEffect, useMemo } from "react";

/**
 * An islet in a calm sea, at real size in metres: a crown of grass and scrub
 * over a smooth band of beach, its coastline wandering in coves and points,
 * and a shelf of sand that falls away under the water, so the sea meets the
 * beach along a true waterline. The sea's own level is the origin's height.
 * Each place grows its own island.
 *
 * @param at - Where its middle stands on the water, east and south, in metres
 * @param radius - How far its coast reaches from its middle on average, in metres
 * @param height - How high its crown stands over the water, in metres
 */
export function Isle({
  at,
  height,
  radius,
}: {
  readonly at: readonly [x: number, z: number];
  readonly height: number;
  readonly radius: number;
}) {
  const [x, z] = at;
  const geometry = useMemo(
    () =>
      isletGeometry({
        height,
        radius,
        seed: Math.round(Math.abs(x * 7 + z * 13)) % 997,
      }),
    [height, radius, x, z]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      position={[x, 0, z]}
      receiveShadow
      userData={{ treatAsOpaque: true }}
    >
      <meshStandardMaterial roughness={0.95} vertexColors />
    </mesh>
  );
}
