import { useBody } from "@repo/design-system/components/three/organism/body";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type { ReactNode, RefObject } from "react";
import { useMemo } from "react";
import type { InstancedMesh } from "three";

/**
 * Many copies of one living body that each move their own way, in a single
 * draw call: rats in a field, owls over it, people crossing a square. The
 * body is fused once at the stage's level of detail and shared by every
 * copy. The caller moves the herd on every frame through `mesh`: it writes
 * each copy's matrix (and, for a `tinted` herd, its colour, which multiplies
 * the colours the body is painted in) and sets how many show with
 * `mesh.count`. The skin is its child.
 *
 * @param shape - The body every copy draws, declared at module level
 * @param count - The most copies the herd can show
 * @param mesh - The instanced mesh the caller moves the herd through
 * @param tinted - Whether each copy takes a colour of its own
 * @param cast - Whether the copies cast and take shadows
 */
export function Herd({
  cast = true,
  children,
  count,
  mesh,
  shape,
  tinted = false,
}: {
  readonly cast?: boolean;
  readonly children: ReactNode;
  readonly count: number;
  readonly mesh: RefObject<InstancedMesh | null>;
  readonly shape: (detail: number) => readonly Form[];
  readonly tinted?: boolean;
}) {
  const geometry = useBody(shape);

  // Every copy starts white, so a tint shows as itself until the caller writes one.
  const tint = useMemo(() => new Float32Array(count * 3).fill(1), [count]);

  return (
    <instancedMesh
      args={[geometry, undefined, count]}
      castShadow={cast}
      frustumCulled={false}
      receiveShadow={cast}
      ref={mesh}
    >
      {tinted && (
        <instancedBufferAttribute args={[tint, 3]} attach="instanceColor" />
      )}
      {children}
    </instancedMesh>
  );
}
