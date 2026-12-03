import { fractalAt } from "@repo/design-system/components/three/field/noise";
import {
  smoothNormals,
  unitNormals,
} from "@repo/design-system/components/three/organism/form";
import { Array as Arr, Schema } from "effect";
import { Matrix4, Quaternion, Vector3 } from "three";

/**
 * Procedural placements and surfaces for filamentous fungi: upright spore
 * stalks (sporangiophores with young and ripening sporangia) and the cottony
 * aerial mycelium felt that drapes over a substrate relief.
 */

const TripleSchema = Schema.Tuple([
  Schema.Finite,
  Schema.Finite,
  Schema.Finite,
]);
const PairSchema = Schema.Tuple([Schema.Finite, Schema.Finite]);

/** One sporangiophore stalk: its foot on the substrate, height, lean and appearance hour. */
const StalkSchema = Schema.Struct({
  appears: Schema.Finite,
  foot: TripleSchema,
  height: Schema.Finite,
  lean: PairSchema,
});
export type Stalk = typeof StalkSchema.Type;

/**
 * Computes instanced transform matrices for sporangiophore stems, young
 * sporangia and ripe darkened sporangia (slightly swollen as spores mature).
 */
export function stalkMatrices(
  stalks: readonly Stalk[],
  stemRadius: number,
  headRadius: number
) {
  const stems = new Float32Array(stalks.length * 16);
  const young = new Float32Array(stalks.length * 16);
  const ripe = new Float32Array(stalks.length * 16);
  const up = new Vector3(0, 1, 0);
  const foot = new Vector3();
  const rise = new Vector3();
  const dir = new Vector3();
  const mid = new Vector3();
  const tip = new Vector3();
  const turn = new Quaternion();
  const scale = new Vector3();
  const matrix = new Matrix4();

  Arr.forEach(stalks, (stalk, index) => {
    foot.set(stalk.foot[0], stalk.foot[1], stalk.foot[2]);
    dir.set(stalk.lean[0], 1, stalk.lean[1]).normalize();
    rise.copy(dir).multiplyScalar(stalk.height);
    mid.copy(foot).addScaledVector(rise, 0.5);
    tip.copy(foot).add(rise);
    turn.setFromUnitVectors(up, dir);

    matrix.compose(mid, turn, scale.set(stemRadius, stalk.height, stemRadius));
    matrix.toArray(stems, index * 16);

    matrix.compose(tip, turn, scale.set(headRadius, headRadius, headRadius));
    matrix.toArray(young, index * 16);

    const ripeRadius = headRadius * 1.12;
    matrix.compose(tip, turn, scale.set(ripeRadius, ripeRadius, ripeRadius));
    matrix.toArray(ripe, index * 16);
  });

  return { ripe, stems, young };
}

/**
 * Builds the draped cottony aerial mycelium felt sheet over a substrate
 * heightfield `reliefAt(x, z)`: smooth upward normals, tiling UVs and RGBA
 * vertex colours that feather alpha softly at the patch rim.
 */
export function veilSurface(
  span: number,
  detail: number,
  reliefAt: (x: number, z: number) => number
) {
  const steps = Math.max(24, Math.round(96 * detail));
  const stride = steps + 1;
  const count = stride * stride;
  const position = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const color = new Float32Array(count * 4);
  const index = new Uint32Array(steps * steps * 6);
  const half = span / 2;

  for (let row = 0; row <= steps; row += 1) {
    const v = row / steps;
    const z = (v - 0.5) * span;
    for (let column = 0; column <= steps; column += 1) {
      const u = column / steps;
      const x = (u - 0.5) * span;
      const fluff = fractalAt(x / 32 + 0.5, z / 32 + 0.5, 9, 9, 4, 4);
      const bean = reliefAt(x, z);
      const reach = 2.4;
      const nearby = Math.max(
        bean,
        reliefAt(x + reach, z),
        reliefAt(x - reach, z),
        reliefAt(x, z + reach),
        reliefAt(x, z - reach)
      );
      const y = Math.max(bean, 0.28) + 0.14 + fluff * 0.3;
      const nx = x / half;
      const nz = z / half;
      const norm = (Math.abs(nx) ** 4 + Math.abs(nz) ** 4) ** 0.25;
      const rim = Math.max(0, Math.min(1, (0.98 - norm) / 0.18));
      const support = Math.min(1, nearby / 0.65);
      const envelope = rim * rim * (3 - 2 * rim) * support;
      // Thinner over high bean crowns so golden soybeans glow warmly through,
      // denser white cottony web binding the gaps between beans.
      const density = bean > 0.6 ? 0.36 + 0.3 * fluff : 0.78 + 0.22 * fluff;
      const alpha = density * envelope;
      const vertex = row * stride + column;
      position.set([x, y, z], vertex * 3);
      uv.set([u, v], vertex * 2);
      color.set([1, 1, 1, alpha], vertex * 4);
    }
  }

  for (let row = 0; row < steps; row += 1) {
    for (let column = 0; column < steps; column += 1) {
      const a = row * stride + column;
      const b = a + stride;
      index.set([a, b, a + 1, a + 1, b, b + 1], (row * steps + column) * 6);
    }
  }

  const normal = smoothNormals(position, index);
  unitNormals(normal);
  return { color, index, normal, position, uv };
}
