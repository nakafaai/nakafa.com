import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { faces } from "@repo/design-system/components/three/organism/budget";
import {
  smoothNormals,
  unitNormals,
  weldNormals,
} from "@repo/design-system/components/three/organism/form";
import { Array as Arr, Schema } from "effect";
import { Color, Euler, Matrix4, Quaternion, Vector3 } from "three";

/**
 * The sculpted half-bean geometry and instanced layout of split seeds lying
 * in one layer (such as cooked soybeans on a banana leaf).
 */

const SeedSizeSchema = Schema.Struct({
  high: Schema.Finite,
  long: Schema.Finite,
  wide: Schema.Finite,
});
export type SeedSize = typeof SeedSizeSchema.Type;

const SeedPlaceSchema = Schema.Struct({
  domed: Schema.Boolean,
  turn: Schema.Finite,
  x: Schema.Finite,
  y: Schema.Finite,
});
export type SeedPlace = typeof SeedPlaceSchema.Type;

/**
 * Sculpts one point of a unit sphere into a split kidney bean half lying on
 * its split face: rounded domed back above, slightly hollow split face below,
 * curved into a kidney silhouette at `size`.
 */
export function splitBeanPoint(
  x: number,
  y: number,
  z: number,
  size: SeedSize
) {
  const up = y < 0 ? 0.07 * y * y : y;
  const bend = 0.16 * (x * x - 0.45);
  return [x * size.long, up * size.high, (z + bend) * size.wide] as const;
}

/**
 * Builds one split-bean surface mesh at `size`, scaled to the stage's
 * `detail` budget, with welded smooth normals and UV coordinates.
 */
export function splitBeanSurface(size: SeedSize, detail: number) {
  const around = faces(44, detail);
  const rings = faces(28, detail);
  const stride = around + 1;
  const count = (rings + 1) * stride;
  const position = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const index = new Uint32Array(rings * around * 6);

  for (let ring = 0; ring <= rings; ring += 1) {
    const v = ring / rings;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    for (let step = 0; step <= around; step += 1) {
      const u = step / around;
      const theta = u * Math.PI * 2;
      const sx = -Math.cos(theta) * sinPhi;
      const sy = cosPhi;
      const sz = Math.sin(theta) * sinPhi;
      const [x, y, z] = splitBeanPoint(sx, sy, sz, size);
      const vertex = ring * stride + step;
      position.set([x, y, z], vertex * 3);
      uv.set([u, v], vertex * 2);
    }
  }

  for (let ring = 0; ring < rings; ring += 1) {
    for (let step = 0; step < around; step += 1) {
      const a = ring * stride + step;
      const b = a + stride;
      index.set([a, b, a + 1, a + 1, b, b + 1], (ring * around + step) * 6);
    }
  }

  const normal = smoothNormals(position, index);
  weldNormals(
    normal,
    Arr.makeBy(rings + 1, (ring) => [ring * stride, ring * stride + around])
  );
  weldNormals(normal, [
    Arr.makeBy(stride, (step) => step),
    Arr.makeBy(stride, (step) => rings * stride + step),
  ]);
  unitNormals(normal);
  return { index, normal, position, uv };
}

/**
 * Computes instanced transform matrices and subtle per-seed tint colours
 * (blended from `baseColor` toward `edgeColor`) for a layer of split seeds.
 */
export function seedLayout(
  seeds: readonly SeedPlace[],
  high: number,
  baseColor: string,
  edgeColor: string
) {
  const matrices = new Float32Array(seeds.length * 16);
  const colors = new Float32Array(seeds.length * 3);
  const matrix = new Matrix4();
  const place = new Vector3();
  const turn = new Quaternion();
  const euler = new Euler();
  const scale = new Vector3(1, 1, 1);
  const base = new Color(baseColor);
  const edge = new Color(edgeColor);
  const tint = new Color();

  Arr.forEach(seeds, (seed, index) => {
    matrix.compose(
      place.set(seed.x, seed.domed ? 0 : high, seed.y),
      turn.setFromEuler(
        euler.set(seed.domed ? 0 : Math.PI, -seed.turn, 0, "YXZ")
      ),
      scale
    );
    matrix.toArray(matrices, index * 16);
    tint.copy(base).lerp(edge, chanceAt(index, 9, 17) * 0.35);
    colors.set([tint.r, tint.g, tint.b], index * 3);
  });

  return { colors, matrices };
}
