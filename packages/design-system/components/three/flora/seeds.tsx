import type {
  SeedPlace,
  SeedSize,
} from "@repo/design-system/components/three/flora/bean";
import {
  seedLayout,
  splitBeanSurface,
} from "@repo/design-system/components/three/flora/bean";
import { bodyDetail } from "@repo/design-system/components/three/organism/budget";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { useSurfaceMaps } from "@repo/design-system/components/three/surface/material";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import {
  BufferAttribute,
  BufferGeometry,
  InstancedBufferAttribute,
} from "three";

/**
 * Instanced sculpted split seeds (such as cooked soybean halves), each placed
 * dome-up or split-face-up with natural per-seed colour variation and fine
 * organic surface relief in a single draw call.
 */
export function Seeds({
  baseColor,
  edgeColor,
  seeds,
  size,
}: {
  readonly baseColor: string;
  readonly edgeColor: string;
  readonly seeds: readonly SeedPlace[];
  readonly size: SeedSize;
}) {
  const { tier } = useStage();
  const detail = bodyDetail(tier);
  const mesh = useRef<InstancedMesh>(null);
  const maps = useSurfaceMaps("tissue", 2, 2);

  const geometry = useMemo(() => {
    const surface = splitBeanSurface(size, detail);
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(surface.position, 3));
    built.setAttribute("normal", new BufferAttribute(surface.normal, 3));
    built.setAttribute("uv", new BufferAttribute(surface.uv, 2));
    built.setIndex(new BufferAttribute(surface.index, 1));
    built.computeBoundingSphere();
    return built;
  }, [detail, size]);

  const layout = useMemo(
    () => seedLayout(seeds, size.high, baseColor, edgeColor),
    [baseColor, edgeColor, seeds, size.high]
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (target === null) {
      return;
    }
    target.instanceMatrix.array.set(layout.matrices);
    target.instanceMatrix.needsUpdate = true;
    target.instanceColor = new InstancedBufferAttribute(layout.colors, 3);
    target.instanceColor.needsUpdate = true;
  }, [layout]);

  return (
    <instancedMesh
      args={[geometry, undefined, seeds.length]}
      castShadow
      receiveShadow
      ref={mesh}
    >
      <meshPhysicalMaterial
        aoMap={maps.finish}
        clearcoat={0.14}
        clearcoatRoughness={0.5}
        map={maps.tone}
        normalMap={maps.normal}
        normalScale={[0.25, 0.25]}
        roughness={0.62}
        roughnessMap={maps.finish}
      />
    </instancedMesh>
  );
}
