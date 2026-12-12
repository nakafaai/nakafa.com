import { useFrame } from "@react-three/fiber";
import {
  grainOf,
  stepFor,
} from "@repo/design-system/components/three/form/detail";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { CELL_COLORS } from "@repo/design-system/lib/material/cell";
import { useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { Euler, Matrix4, Quaternion, Vector3 } from "three";

/** How much a coccus settles on the slide: its height as a share of its width. */
const SETTLE = 0.9;

/** The radius the geometry is drawn at, from which every cell is scaled. */
const UNIT = 1;

/**
 * A colony of cocci lying on a slide in the field of a light microscope:
 * round golden cells with a wet membrane that lets the light through,
 * settled a little on the glass. Each cell is read on every frame from
 * `cells`, which holds its x, its z and its radius one after another, so a
 * colony grows and divides without drawing anything new. The first `count`
 * cells show; `cells` holds room for as many as the colony may reach.
 *
 * It is drawn in scene units on the slide's plane, y = 0.
 *
 * @param cells - The x, z and radius of every cell, three numbers per cell
 * @param count - How many of the cells show now
 */
export function Cocci({
  cells,
  count,
}: {
  readonly cells: Float32Array;
  readonly count: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const { reach, tier } = useStage();
  const step = stepFor(grainOf(tier, reach), UNIT * 0.1);
  const pose = useMemo(
    () => ({
      matrix: new Matrix4(),
      place: new Vector3(),
      size: new Vector3(),
      turn: new Quaternion(),
      twist: new Euler(),
    }),
    []
  );
  const capacity = Math.floor(cells.length / 3);

  useFrame(() => {
    const colony = mesh.current;
    if (colony === null) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      const radius = cells[index * 3 + 2] ?? 0;
      pose.place.set(
        cells[index * 3] ?? 0,
        radius * SETTLE,
        cells[index * 3 + 1] ?? 0
      );
      pose.twist.set(0, index * 2.39, 0);
      pose.turn.setFromEuler(pose.twist);
      pose.size.set(
        radius,
        radius * SETTLE,
        radius * (1 + 0.04 * Math.sin(index * 1.7))
      );
      pose.matrix.compose(pose.place, pose.turn, pose.size);
      colony.setMatrixAt(index, pose.matrix);
    }
    colony.count = count;
    colony.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      args={[undefined, undefined, capacity]}
      castShadow
      frustumCulled={false}
      receiveShadow
      ref={mesh}
    >
      <sphereGeometry
        args={[
          UNIT,
          Math.ceil((Math.PI * 2) / step),
          Math.ceil(Math.PI / step),
        ]}
      />
      <SurfaceMaterial
        bump={0.12}
        color={CELL_COLORS.staphylococcus}
        repeat={[3, 2]}
        roughness={0.5}
        surface="tissue"
        wet
      />
    </instancedMesh>
  );
}
