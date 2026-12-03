import { chanceAt } from "@repo/design-system/components/three/field/noise";
import {
  joinMeshes,
  limbMesh,
  smoothPath,
} from "@repo/design-system/components/three/flora/limb";
import { solidOf } from "@repo/design-system/components/three/flora/solid";
import { Array as Arr } from "effect";
import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  Path,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";

const TUBE = 0.14;
const VESSEL = -0.42;

/** A straight upright axis from `from` to `to` at `x`, laid out in enough places to carry relief. */
function upright(x: number, from: number, to: number) {
  return Arr.makeBy(
    10,
    (step) => [x, from + ((to - from) * step) / 9, 0] as const
  );
}

/** The strands that feed one sieve-tube element from its companion cell. */
function companionLinks(bottom: number) {
  return solidOf(
    joinMeshes(
      Arr.makeBy(4, (bridge) => {
        const y = bottom + bridge * 0.08;
        return limbMesh({
          arc: 1,
          base: 0.008,
          flare: 0,
          furrow: 0,
          path: smoothPath(
            [
              [TUBE - 0.01, y, 0.03],
              [0.16, y + 0.01 * (chanceAt(bridge, 1, 2) - 0.5), 0.035],
              [0.19, y, 0.03],
            ],
            6
          ),
          seed: bridge,
          sides: 6,
          tip: 0.008,
        });
      })
    )
  );
}

export function buildVascular() {
  const spiral = new CatmullRomCurve3(
    Arr.makeBy(133, (step) => {
      const turn = (step / 12) * 2 * Math.PI;
      return new Vector3(
        VESSEL + Math.cos(turn) * 0.09,
        0.16 + (1.06 * step) / 132,
        Math.sin(turn) * 0.09
      );
    })
  );
  const element = (from: number, to: number) =>
    solidOf(
      limbMesh({
        arc: 0.72,
        base: TUBE,
        flare: 0,
        furrow: 0.02,
        path: upright(0, from, to),
        seed: 3,
        sides: 40,
        tip: TUBE,
      })
    );
  return {
    bare: solidOf(
      limbMesh({
        arc: 1,
        base: 0.1,
        flare: 0,
        furrow: 0.03,
        path: upright(0, 0.2, 0.5),
        seed: 8,
        sides: 28,
        tip: 0.1,
      })
    ),
    bark: solidOf(
      limbMesh({
        arc: 0.5,
        base: 0.64,
        flare: 0.06,
        furrow: 0.1,
        path: upright(-0.04, 0.12, 1.24),
        seed: 6,
        sides: 64,
        tip: 0.62,
      })
    ),
    lower: element(0.22, 0.71),
    lowerLinks: companionLinks(0.34),
    rootstock: solidOf(
      limbMesh({
        arc: 1,
        base: 0.082,
        flare: 0.25,
        furrow: 0.12,
        path: upright(0, 0, 0.24),
        seed: 11,
        sides: 16,
        tip: 0.115,
      })
    ),
    roots: solidOf(
      joinMeshes(
        Arr.makeBy(9, (root) => {
          const turn = (root / 9) * 2 * Math.PI + chanceAt(root, 1, 4);
          const reach = 0.18 + 0.16 * chanceAt(root, 2, 4);
          return limbMesh({
            arc: 1,
            base: 0.014,
            flare: 0.4,
            furrow: 0.1,
            path: smoothPath(
              [
                [Math.cos(turn) * 0.1, 0.1, Math.sin(turn) * 0.07],
                [
                  Math.cos(turn) * (0.1 + reach * 0.5),
                  0.05,
                  Math.sin(turn) * (0.07 + reach * 0.5),
                ],
                [
                  Math.cos(turn + 0.3) * (0.1 + reach),
                  0.012,
                  Math.sin(turn + 0.3) * (0.07 + reach),
                ],
              ],
              10
            ),
            seed: root,
            sides: 6,
            tip: 0.003,
          });
        })
      )
    ),
    spiral: new TubeGeometry(spiral, 330, 0.011, 8, false),
    upper: element(0.73, 1.2),
    upperLinks: companionLinks(0.84),
    vessel: solidOf(
      limbMesh({
        arc: 1,
        base: 0.085,
        flare: 0,
        furrow: 0,
        path: upright(VESSEL, 0.15, 1.23),
        seed: 2,
        sides: 28,
        tip: 0.085,
      })
    ),
  };
}

export function buildSievePlate() {
  const wall = new Shape().absarc(0, 0, TUBE + 0.006, 0, Math.PI * 2);
  wall.holes = Arr.map(Arr.range(0, 18), (pore) => {
    const far = pore === 0 ? 0 : 0.045 + 0.045 * Math.floor((pore + 5) / 12);
    const turn = (pore / (pore < 7 ? 6 : 12)) * Math.PI * 2;
    return new Path().absarc(
      Math.cos(turn) * far,
      Math.sin(turn) * far,
      0.0125,
      0,
      Math.PI * 2,
      true
    );
  });
  return new ExtrudeGeometry(wall, {
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    curveSegments: 20,
    depth: 0.022,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.011, 0);
}
