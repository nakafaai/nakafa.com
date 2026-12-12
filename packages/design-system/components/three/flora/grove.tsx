import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { crownGeometry } from "@repo/design-system/components/three/flora/crown";
import { useRelief } from "@repo/design-system/components/three/stage/terrain";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { Color, CylinderGeometry, Object3D } from "three";

/** How many unlike crowns the grove's trees are drawn from. */
const CROWNS = [11, 23, 37] as const;

/** How tall the bare trunk stands under the crown, as a share of the crown's spread. */
const BOLE = 0.42;

/** How far the trunk tapers, its radius at the crown and at the ground as shares of its height. */
const TRUNK_TOP = 0.05;
const TRUNK_FOOT = 0.08;

/** The trunk's mesh: a tapered post a metre tall with its foot at the origin. */
function trunkGeometry() {
  const trunk = new CylinderGeometry(TRUNK_TOP, TRUNK_FOOT, 1, 7);
  trunk.translate(0, 0.5, 0);
  return trunk;
}

/**
 * A grove of broadleaf trees at real size, as a park or the edge of a wood
 * looks from the air: each tree a rounded crown of foliage on a short bare
 * trunk, every one turned its own way and its leaves a shade of its own.
 * The trees are drawn as a few crowns repeated, so a hundred of them cost
 * the device little more than one, and each stands on the stage's ground
 * where it rolls.
 *
 * @param trees - Each tree: where it stands, east and south in metres, and how wide its crown spreads, in metres
 */
export function Grove({
  trees,
}: {
  readonly trees: readonly {
    readonly at: readonly [x: number, z: number];
    readonly spread: number;
  }[];
}) {
  const heightAt = useRelief();
  const crowns = useMemo(() => Arr.map(CROWNS, crownGeometry), []);
  const trunk = useMemo(trunkGeometry, []);
  const crownRefs = useRef<(InstancedMesh | null)[]>([]);
  const trunkRef = useRef<InstancedMesh>(null);
  const groups = useMemo(
    () =>
      Arr.map(CROWNS, (_, crown) =>
        Arr.filter(trees, (_tree, index) => index % CROWNS.length === crown)
      ),
    [trees]
  );

  useLayoutEffect(() => {
    const placer = new Object3D();
    const tint = new Color();
    Arr.forEach(groups, (group, crown) => {
      const mesh = crownRefs.current[crown];
      if (!mesh) {
        return;
      }
      Arr.forEach(group, (tree, index) => {
        const [x, z] = tree.at;
        const radius = tree.spread / 2;
        const bole = tree.spread * BOLE;
        placer.position.set(x, heightAt(x, z) + bole + radius * 0.5, z);
        placer.rotation.set(0, chanceAt(index, crown, 5) * 2 * Math.PI, 0);
        placer.scale.set(radius, radius, radius);
        placer.updateMatrix();
        mesh.setMatrixAt(index, placer.matrix);
        mesh.setColorAt(
          index,
          tint.setScalar(0.84 + 0.3 * chanceAt(index, crown, 9))
        );
      });
      mesh.count = group.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
      mesh.computeBoundingSphere();
    });
    const trunks = trunkRef.current;
    if (!trunks) {
      return;
    }
    Arr.forEach(trees, (tree, index) => {
      const [x, z] = tree.at;
      const height = tree.spread * BOLE + tree.spread * 0.3;
      placer.position.set(x, heightAt(x, z) - 0.3, z);
      placer.rotation.set(0, 0, 0);
      placer.scale.set(height, height, height);
      placer.updateMatrix();
      trunks.setMatrixAt(index, placer.matrix);
    });
    trunks.count = trees.length;
    trunks.instanceMatrix.needsUpdate = true;
    trunks.computeBoundingSphere();
  }, [groups, heightAt, trees]);

  useLayoutEffect(
    () => () => {
      Arr.forEach(crowns, (crown) => crown.dispose());
      trunk.dispose();
    },
    [crowns, trunk]
  );

  return (
    <group>
      {Arr.map(crowns, (crown, index) => (
        <instancedMesh
          args={[crown, undefined, Math.max(trees.length, 1)]}
          castShadow
          key={`${CROWNS[index]}:${trees.length}`}
          receiveShadow
          ref={(mesh) => {
            crownRefs.current[index] = mesh;
          }}
        >
          <meshStandardMaterial roughness={0.92} vertexColors />
        </instancedMesh>
      ))}
      <instancedMesh
        args={[trunk, undefined, Math.max(trees.length, 1)]}
        castShadow
        key={trees.length}
        ref={trunkRef}
      >
        <meshStandardMaterial color={FLORA_COLORS.barkGrey} roughness={0.95} />
      </instancedMesh>
    </group>
  );
}
