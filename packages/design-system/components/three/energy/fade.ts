/**
 * The fade of light through a glowing body along its length: a beam
 * thinning out from its lens, a flame thinning to its tip. Painted once as
 * a strip of pixels `steps` long, four bytes a pixel, dense at its start
 * and gone at its end, falling as `1 - along` to the power `fall`.
 */
export function fadePixels(steps: number, fall: number) {
  return Uint8Array.from({ length: Math.max(steps, 0) * 4 }, (_, byte) => {
    const along = Math.floor(byte / 4) / Math.max(steps - 1, 1);
    return Math.round(255 * (1 - along) ** fall);
  });
}
