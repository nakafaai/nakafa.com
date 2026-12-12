import {
  chanceAt,
  fractalAt,
} from "@repo/design-system/components/three/field/noise";

/**
 * A plume of gas rising from a mouth: the steam over boiling water, the
 * smoke and hot air over a fire. It is drawn as soft puffs with no edge,
 * each born small at the mouth, rising and swelling as it mixes with the
 * air, drifting with the breeze and thinning to nothing at the top.
 */

/** The floats each puff writes: its place across, up and deep, its size, and how dense it is. */
export const PUFF_STRIDE = 5;

/** How much of a puff's life it takes to grow in at the mouth. */
const BIRTH = 0.12;

/**
 * A puff painted as white pixels whose opacity is the gas's density, `size`
 * pixels square, four bytes a pixel: dense in its middle, frayed at its edge
 * by noise, and clear at the border of the picture.
 */
export function puffPixels(size: number) {
  return Uint8Array.from({ length: size * size * 4 }, (_, byte) => {
    if (byte % 4 !== 3) {
      return 255;
    }
    const pixel = (byte - 3) / 4;
    const x = ((pixel % size) + 0.5) / size - 0.5;
    const y = (Math.floor(pixel / size) + 0.5) / size - 0.5;
    const fray = fractalAt(x + 0.5, y + 0.5, 4, 4, 31) * 0.22;
    const fall = Math.max(0, 1 - Math.hypot(x, y) / (0.5 - 0.06 + fray * 0.2));
    return Math.round(255 * fall * fall * (0.7 + fray));
  });
}

/**
 * Where every puff of a plume is at `clock` seconds, written into `out`
 * (`PUFF_STRIDE` floats a puff), so a frame allocates nothing. The mouth is
 * at the origin; puffs rise `height` in `life` seconds, swell from `mouth`
 * across to `top` across, drift `drift` along +x by the top, and are as
 * dense as `strength` at their densest.
 *
 * @param out - Where the puffs are written
 * @param clock - The plume's own time, in seconds
 * @param shape - How the plume rises, swells and drifts, and how dense it is
 */
export function placePuffs(
  out: Float32Array,
  clock: number,
  shape: {
    readonly drift: number;
    readonly height: number;
    readonly life: number;
    readonly mouth: number;
    readonly strength: number;
    readonly top: number;
  }
) {
  const count = out.length / PUFF_STRIDE;
  for (let puff = 0; puff < count; puff += 1) {
    const seed = chanceAt(puff, 7, 41);
    const age = (clock / shape.life + puff / count + seed * 0.37) % 1;
    const sway = Math.sin(age * 5 + seed * 6.28) * shape.mouth * 0.35;
    const at = puff * PUFF_STRIDE;
    out[at] = shape.drift * age ** 1.6 + sway;
    out[at + 1] = shape.height * age;
    out[at + 2] = (chanceAt(puff, 9, 43) - 0.5) * shape.mouth * 0.6;
    out[at + 3] = shape.mouth + (shape.top - shape.mouth) * age ** 0.8;
    out[at + 4] = shape.strength * Math.min(age / BIRTH, 1) * (1 - age) ** 1.4;
  }
  return out;
}

/** A plume's puffs, ready to be written each frame. */
export function puffsOf(count: number) {
  return new Float32Array(Math.max(count, 0) * PUFF_STRIDE);
}
