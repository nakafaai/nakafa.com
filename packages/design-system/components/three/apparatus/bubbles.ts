import { chanceAt } from "@repo/design-system/components/three/field/noise";

/**
 * The bubbles in water heated from below. Vapour bubbles form on the hot
 * floor and rise: a few small ones while the water warms, and as it nears
 * its boil more of them, larger, swelling as they rise, until the whole
 * floor seethes.
 */

/** The floats each bubble writes: its place across, up and deep, and its radius. */
export const BUBBLE_STRIDE = 4;

/** How fast the slowest and the fastest bubble rise, in metres a second. */
const RISE = { least: 0.07, most: 0.19 } as const;

/** The radius of the smallest bubble and of the largest at a full boil, in metres. */
const SIZE = { least: 0.0006, most: 0.0026 } as const;

/**
 * Where every bubble in a column of water is at `clock` seconds, written
 * into `out` (`BUBBLE_STRIDE` floats a bubble), so a frame allocates
 * nothing. The floor's middle is at the origin. `share` from 0 to 1 is how
 * near the water is to its boil: it sets how many bubbles rise and how large
 * they grow, and a bubble past that share is written with no size.
 *
 * @param out - Where the bubbles are written
 * @param clock - The water's own time, in seconds
 * @param column - The water's depth, the radius of its floor and how near it is to its boil; a floor squeezed toward the reader names how far it reaches that way
 */
export function placeBubbles(
  out: Float32Array,
  clock: number,
  column: {
    readonly deep?: number;
    readonly depth: number;
    readonly radius: number;
    readonly share: number;
  }
) {
  const count = out.length / BUBBLE_STRIDE;
  const live = Math.round(column.share * count);
  const span = Math.max(column.depth - SIZE.most * 2, 0);
  for (let bubble = 0; bubble < count; bubble += 1) {
    const seed = chanceAt(bubble, 3, 71);
    const away = Math.sqrt(chanceAt(bubble, 5, 73)) * column.radius * 0.88;
    const angle = chanceAt(bubble, 7, 79) * Math.PI * 2;
    const speed = RISE.least + (RISE.most - RISE.least) * seed;
    const up = span > 0 ? (clock * speed + seed * span) % span : 0;
    const grown = SIZE.least + (SIZE.most - SIZE.least) * column.share * seed;
    const at = bubble * BUBBLE_STRIDE;
    out[at] = Math.cos(angle) * away;
    out[at + 1] = SIZE.most + up;
    out[at + 2] =
      Math.sin(angle) * away * ((column.deep ?? column.radius) / column.radius);
    out[at + 3] =
      bubble < live && span > 0 ? grown * (0.6 + (0.4 * up) / span) : 0;
  }
  return out;
}

/** A column's bubbles, ready to be written each frame. */
export function bubblesOf(count: number) {
  return new Float32Array(Math.max(count, 0) * BUBBLE_STRIDE);
}
