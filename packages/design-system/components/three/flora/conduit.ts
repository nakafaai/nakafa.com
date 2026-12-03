import {
  chanceAt,
  fractalAt,
} from "@repo/design-system/components/three/field/noise";
import {
  joinMeshes,
  limbMesh,
  smoothPath,
} from "@repo/design-system/components/three/flora/limb";
import { solidOf } from "@repo/design-system/components/three/flora/solid";
import { Array as Arr } from "effect";
import {
  CatmullRomCurve3,
  DataTexture,
  LinearFilter,
  TubeGeometry,
  Vector3,
} from "three";

export const BORE = 0.18;
const FOOT = 0.14;
export const CROWN = 1.2;

/** A straight upright axis from `from` to `to`, laid out in enough places to carry relief. */
function upright(from: number, to: number) {
  return Arr.makeBy(
    12,
    (step) => [0, from + ((to - from) * step) / 11, 0] as const
  );
}

export function buildConduit() {
  return {
    bark: solidOf(
      limbMesh({
        arc: 0.5,
        base: 0.34,
        flare: 0.16,
        furrow: 0.16,
        path: upright(FOOT, CROWN),
        seed: 4,
        sides: 48,
        tip: 0.31,
      })
    ),
    roots: solidOf(
      joinMeshes(
        Arr.makeBy(11, (root) => {
          const turn = (root / 11) * 2 * Math.PI + chanceAt(root, 1, 6);
          const reach = 0.3 + 0.2 * chanceAt(root, 2, 6);
          return limbMesh({
            arc: 1,
            base: 0.05 + 0.03 * chanceAt(root, 3, 6),
            flare: 0.5,
            furrow: 0.2,
            path: smoothPath(
              [
                [Math.cos(turn) * 0.16, FOOT + 0.08, Math.sin(turn) * 0.16],
                [
                  Math.cos(turn) * (0.2 + reach * 0.4),
                  FOOT - 0.02,
                  Math.sin(turn) * (0.2 + reach * 0.4),
                ],
                [
                  Math.cos(turn + 0.2) * (0.2 + reach * 0.8),
                  FOOT - 0.07,
                  Math.sin(turn + 0.2) * (0.2 + reach * 0.8),
                ],
                [
                  Math.cos(turn + 0.3) * (0.2 + reach),
                  FOOT - 0.14,
                  Math.sin(turn + 0.3) * (0.2 + reach),
                ],
              ],
              12
            ),
            seed: root,
            sides: 10,
            tip: 0.008,
          });
        })
      )
    ),
    wood: solidOf(
      limbMesh({
        arc: 0.5,
        base: 0.3,
        flare: 0.1,
        furrow: 0.02,
        path: upright(FOOT, CROWN - 0.005),
        seed: 5,
        sides: 48,
        tip: 0.28,
      })
    ),
  };
}

export function buildLignin() {
  const ring = (y: number) =>
    new CatmullRomCurve3(
      Arr.makeBy(24, (step) => {
        const turn = (step / 24) * 2 * Math.PI;
        return new Vector3(Math.cos(turn) * BORE, y, Math.sin(turn) * BORE);
      }),
      true
    );
  const spiral = new CatmullRomCurve3(
    Arr.makeBy(97, (step) => {
      const turn = (step / 12) * 2 * Math.PI;
      return new Vector3(
        Math.cos(turn) * BORE,
        0.53 + (0.34 * step) / 96,
        Math.sin(turn) * BORE
      );
    })
  );
  return {
    pits: Arr.flatMap(Arr.range(0, 5), (row) =>
      Arr.map(Arr.range(0, 8), (pit) => {
        const turn = ((pit + 0.5 * (row % 2)) / 9) * Math.PI + Math.PI;
        return {
          id: `${row}-${pit}`,
          place: [
            Math.cos(turn) * (BORE + 0.002),
            0.92 + row * 0.05,
            Math.sin(turn) * (BORE + 0.002),
          ] as const,
          turn,
        };
      })
    ),
    rings: Arr.map(
      [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5],
      (y) => new TubeGeometry(ring(y), 48, 0.012, 8, true)
    ),
    spiral: new TubeGeometry(spiral, 240, 0.012, 8, false),
  };
}

export function buildGuards() {
  return solidOf(
    joinMeshes(
      Arr.map([-1, 1], (side) =>
        limbMesh({
          arc: 1,
          base: 0.02,
          flare: 0,
          furrow: 0,
          path: smoothPath(
            [
              [0, 0, -0.06],
              [side * 0.034, 0, -0.03],
              [side * 0.04, 0, 0],
              [side * 0.034, 0, 0.03],
              [0, 0, 0.06],
            ],
            16
          ),
          seed: side + 2,
          sides: 12,
          tip: 0.02,
        })
      )
    )
  );
}

/** Alpha for the softly lit plume above a transpiring leaf. */
export function buildVaporTexture() {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const along = y / (size - 1);
      const side = (x / (size - 1)) * 2 - 1;
      const drift = 0.17 * Math.sin(along * Math.PI * 2);
      const width = 0.2 + 0.67 * along;
      const across = Math.max(0, 1 - ((side - drift) / width) ** 2);
      const noise = fractalAt(x / size, along, 5, 6, 12);
      const at = (y * size + x) * 4;
      pixels[at] = 255;
      pixels[at + 1] = 255;
      pixels[at + 2] = 255;
      pixels[at + 3] =
        255 *
        across ** 2 *
        Math.sin(along * Math.PI) ** 2 *
        (0.32 + 0.68 * noise);
    }
  }
  const texture = new DataTexture(pixels, size, size);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
