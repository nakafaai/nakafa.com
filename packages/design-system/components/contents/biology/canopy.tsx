import { leafBlade } from "@repo/design-system/components/contents/biology/flora";
import { hashUnit } from "@repo/design-system/components/contents/simulation/grain";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { CatmullRomCurve3, Color, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Builds a realistic spreading broadleaf shade tree with fork branches and dappled leaf clusters. */
export function useBroadleafTree(seed = 8) {
  const { foliage, trunk } = useMemo(() => {
    const mainTrunk = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0, 0, 0),
        new Vector3(0.03, 0.34, 0.01),
        new Vector3(-0.02, 0.66, -0.02),
      ]),
      14,
      0.068,
      10,
      false
    );
    const tp = mainTrunk.getAttribute("position");
    for (let i = 0; i < tp.count; i += 1) {
      const y = tp.getY(i);
      const taper = Math.max(0.55, 1 - y * 0.55);
      const flare = y < 0.14 ? 1 + (0.14 - y) * 3.0 : 1;
      tp.setX(i, tp.getX(i) * taper * flare);
      tp.setZ(i, tp.getZ(i) * taper * flare);
    }
    mainTrunk.computeVertexNormals();

    const deep = new Color(BIOME_COLORS.canopyDeep);
    const mid = new Color(BIOME_COLORS.canopyEmerald);
    const sun = new Color(BIOME_COLORS.canopySun);
    const limbs = Arr.map(Arr.range(0, 4), (l) => {
      const yaw = (l / 5) * Math.PI * 2 + hashUnit(seed + l, 2) * 0.4;
      const reach = 0.34 + hashUnit(seed + l, 4) * 0.12;
      const tipY = 0.92 + hashUnit(seed + l, 6) * 0.18;
      const curve = new CatmullRomCurve3([
        new Vector3(-0.01, 0.58, -0.01),
        new Vector3(
          Math.cos(yaw) * reach * 0.52,
          0.78,
          Math.sin(yaw) * reach * 0.52
        ),
        new Vector3(Math.cos(yaw) * reach, tipY, Math.sin(yaw) * reach),
      ]);
      const tip = curve.getPoint(1);
      const leaves = Arr.map(Arr.range(0, 9), (f) => {
        const fa = (f / 10) * Math.PI * 2 + hashUnit(seed + l * 10 + f, 7);
        const pitch = -0.15 + hashUnit(seed + l * 10 + f, 9) * 0.85;
        const offset = new Vector3(
          Math.cos(fa) * 0.09,
          (hashUnit(seed + f, 11) - 0.3) * 0.14,
          Math.sin(fa) * 0.09
        );
        return leafBlade(
          tip.clone().add(offset),
          fa,
          pitch,
          0.22 + hashUnit(seed + l + f, 13) * 0.08,
          0.11,
          0.22,
          4,
          f % 3 === 0 ? deep : mid,
          sun
        );
      });
      return {
        branch: new TubeGeometry(curve, 10, 0.028, 7, false).toNonIndexed(),
        leaves,
      };
    });
    return {
      foliage: mergeGeometries(Arr.flatMap(limbs, (item) => item.leaves)),
      trunk: mergeGeometries([
        mainTrunk.toNonIndexed(),
        ...Arr.map(limbs, (item) => item.branch),
      ]),
    };
  }, [seed]);
  useEffect(
    () => () => {
      trunk.dispose();
      foliage.dispose();
    },
    [foliage, trunk]
  );
  return { foliage, trunk };
}
