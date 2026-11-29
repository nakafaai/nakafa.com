import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { loadGlyphs } from "@/components/tenant/classes/forum/chunk";
import { GLYPHS } from "@/components/tenant/classes/forum/glyphs";

describe("the chunk of the chat's emoji", () => {
  it.effect("loads the emoji the chooser and the composers share", () =>
    loadGlyphs.pipe(Effect.map((glyphs) => expect(glyphs).toBe(GLYPHS)))
  );
});
