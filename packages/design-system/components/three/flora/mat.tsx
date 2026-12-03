import { leafMatSurface } from "@repo/design-system/components/three/flora/vein";
import { bodyDetail } from "@repo/design-system/components/three/organism/budget";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { useEffect, useMemo } from "react";
import { BufferAttribute, BufferGeometry } from "three";

/**
 * A broad cut leaf lying on a bench (such as a banana leaf under fermenting
 * tempeh): parallel lateral vein ridges across the blade, flat under its
 * central patch and softly waved farther out, scaled to the stage's tier.
 */
export function LeafMat({
  color,
  depth,
  drop = 0,
  flatFrom,
  flatTo,
  repeat = [5, 4],
  width,
}: {
  readonly color: string;
  readonly depth: number;
  readonly drop?: number;
  readonly flatFrom: number;
  readonly flatTo: number;
  readonly repeat?: readonly [number, number];
  readonly width: number;
}) {
  const { tier } = useStage();
  const detail = bodyDetail(tier);

  const geometry = useMemo(() => {
    const surface = leafMatSurface({
      depth,
      detail,
      flatFrom,
      flatTo,
      width,
    });
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(surface.position, 3));
    built.setAttribute("normal", new BufferAttribute(surface.normal, 3));
    built.setAttribute("uv", new BufferAttribute(surface.uv, 2));
    built.setIndex(new BufferAttribute(surface.index, 1));
    built.computeBoundingSphere();
    return built;
  }, [depth, detail, flatFrom, flatTo, width]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={[0, -drop, 0]} receiveShadow>
      <SurfaceMaterial
        bump={0.3}
        coat={0.28}
        color={color}
        repeat={repeat}
        roughness={0.55}
        surface="leaf"
      />
    </mesh>
  );
}
