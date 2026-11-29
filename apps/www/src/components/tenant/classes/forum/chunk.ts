import { readChunk } from "@repo/design-system/lib/lazy";
import { Effect } from "effect";

/**
 * Loads the chat's emoji, which ship with the page as a chunk of their own (`glyphs`), on the first intent on an emoji
 * button. A composer that opens on a learner's intent loads them as it opens, so its chooser opens at the first press.
 */
export const loadGlyphs = readChunk(
  () => import("@/components/tenant/classes/forum/glyphs")
).pipe(Effect.map((module) => module.GLYPHS));
