import { bodyDetail } from "@repo/design-system/components/three/organism/budget";
import type { Stalk } from "@repo/design-system/components/three/organism/mycelium";
import {
  stalkMatrices,
  veilSurface,
} from "@repo/design-system/components/three/organism/mycelium";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { useSurfaceMaps } from "@repo/design-system/components/three/surface/material";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { BufferAttribute, BufferGeometry } from "three";

/**
 * Instanced filamentous hyphae rendered as a single open-tube mesh whose
 * visible segment count grows cleanly with `shown` without allocating.
 */
export function Hyphae({
  color,
  placements,
  shown,
}: {
  readonly color: string;
  readonly placements: Float32Array;
  readonly shown: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const total = Math.floor(placements.length / 16);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (target === null) {
      return;
    }
    target.instanceMatrix.array.set(placements);
    target.instanceMatrix.needsUpdate = true;
  }, [placements]);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (target !== null) {
      target.count = shown;
    }
  }, [shown]);

  return (
    <instancedMesh
      args={[undefined, undefined, total]}
      frustumCulled={false}
      ref={mesh}
    >
      <cylinderGeometry args={[1, 1, 1, 5, 1, true]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </instancedMesh>
  );
}

/**
 * Instanced upright fungal spore stalks (sporangiophores) with round white
 * young sporangia that darken as spores ripen.
 */
export function Sporangia({
  darkened,
  formed,
  headRadius,
  ripeColor,
  stalks,
  stemColor,
  stemRadius,
  youngColor,
}: {
  readonly darkened: number;
  readonly formed: number;
  readonly headRadius: number;
  readonly ripeColor: string;
  readonly stalks: readonly Stalk[];
  readonly stemColor: string;
  readonly stemRadius: number;
  readonly youngColor: string;
}) {
  const stems = useRef<InstancedMesh>(null);
  const young = useRef<InstancedMesh>(null);
  const ripe = useRef<InstancedMesh>(null);
  const matrices = useMemo(
    () => stalkMatrices(stalks, stemRadius, headRadius),
    [headRadius, stalks, stemRadius]
  );

  useLayoutEffect(() => {
    const pairs = [
      [stems.current, matrices.stems],
      [young.current, matrices.young],
      [ripe.current, matrices.ripe],
    ] as const;
    for (const [target, data] of pairs) {
      if (target !== null) {
        target.instanceMatrix.array.set(data);
        target.instanceMatrix.needsUpdate = true;
      }
    }
  }, [matrices]);

  useLayoutEffect(() => {
    if (stems.current !== null && young.current !== null) {
      stems.current.count = formed;
      young.current.count = formed;
    }
    if (ripe.current !== null) {
      ripe.current.count = darkened;
    }
  }, [darkened, formed]);

  return (
    <group>
      <instancedMesh
        args={[undefined, undefined, stalks.length]}
        frustumCulled={false}
        ref={stems}
      >
        <cylinderGeometry args={[1, 1.4, 1, 6, 1, true]} />
        <meshStandardMaterial color={stemColor} roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        args={[undefined, undefined, stalks.length]}
        frustumCulled={false}
        ref={young}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={youngColor} roughness={0.7} />
      </instancedMesh>
      <instancedMesh
        args={[undefined, undefined, stalks.length]}
        frustumCulled={false}
        ref={ripe}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={ripeColor} roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

/**
 * The cottony aerial mycelium felt that thickens over a substrate relief as
 * `cover` climbs from 0 to 1, textured with fine matted fibres and softly
 * feathered at its outer rim.
 */
export function MyceliumVeil({
  color,
  cover,
  relief,
  span,
}: {
  readonly color: string;
  readonly cover: number;
  readonly relief: (x: number, z: number) => number;
  readonly span: number;
}) {
  const { tier } = useStage();
  const detail = bodyDetail(tier);
  const fibres = useSurfaceMaps("cloth", 10, 10);

  const geometry = useMemo(() => {
    const surface = veilSurface(span, detail, relief);
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(surface.position, 3));
    built.setAttribute("normal", new BufferAttribute(surface.normal, 3));
    built.setAttribute("uv", new BufferAttribute(surface.uv, 2));
    built.setAttribute("color", new BufferAttribute(surface.color, 4));
    built.setIndex(new BufferAttribute(surface.index, 1));
    built.computeBoundingSphere();
    return built;
  }, [detail, relief, span]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshStandardMaterial
        color={color}
        depthWrite={false}
        normalMap={fibres.normal}
        opacity={Math.min(1, cover * cover * 0.78)}
        roughness={1}
        transparent
        vertexColors
      />
    </mesh>
  );
}
