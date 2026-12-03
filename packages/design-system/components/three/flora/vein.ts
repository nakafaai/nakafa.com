import { fractalAt } from "@repo/design-system/components/three/field/noise";
import {
  smoothNormals,
  unitNormals,
} from "@repo/design-system/components/three/organism/form";
import { Schema } from "effect";

/**
 * The surface of a broad cut leaf lying flat on a bench (such as a banana
 * leaf): fine parallel lateral veins running across the blade, flat under
 * its central patch, and gently waved toward its outer edges.
 */

const LeafMatSchema = Schema.Struct({
  /** Depth of the leaf blade along z, in local units. */
  depth: Schema.Finite,
  /** Radius where edge waviness begins to rise from the flat middle. */
  flatFrom: Schema.Finite,
  /** Radius where edge waviness reaches full amplitude. */
  flatTo: Schema.Finite,
  /** Share of full grid density from the stage tier (0.5 to 1). */
  detail: Schema.Finite,
  /** Width of the leaf blade along x, in local units. */
  width: Schema.Finite,
});
type LeafMatSpec = typeof LeafMatSchema.Type;

/** Smoothly ramps from 0 at `from` to 1 at `to`. */
function ramp(value: number, from: number, to: number) {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
}

/**
 * Builds the displaced surface of a broad parallel-veined leaf blade lying
 * in the x-z plane: vertices, smooth unit normals, texture coordinates and
 * triangle indices.
 */
export function leafMatSurface(spec: LeafMatSpec) {
  const columns = Math.max(32, Math.round(240 * spec.detail));
  const rows = Math.max(8, Math.round(24 * spec.detail));
  const stride = columns + 1;
  const count = stride * (rows + 1);
  const position = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const index = new Uint32Array(columns * rows * 6);

  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const z = (v - 0.5) * spec.depth;
    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const x = (u - 0.5) * spec.width;
      const vein = Math.cos((x + z * 0.18) * 5.2) * 0.07;
      const away = ramp(Math.hypot(x, z), spec.flatFrom, spec.flatTo);
      const wave = (fractalAt(u, v, 3, 3, 12, 3) - 0.5) * 0.3;
      const vertex = row * stride + column;
      position.set([x, vein + wave * away, z], vertex * 3);
      uv.set([u, v], vertex * 2);
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * stride + column;
      const b = a + stride;
      index.set([a, b, a + 1, a + 1, b, b + 1], (row * columns + column) * 6);
    }
  }

  const normal = smoothNormals(position, index);
  unitNormals(normal);
  return { index, normal, position, uv };
}
