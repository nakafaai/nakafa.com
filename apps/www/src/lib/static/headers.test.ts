// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Option, Result } from "effect";
import { renderHeadersFile } from "@/lib/security/headers";
import { STATIC_HEADER_RULES } from "@/lib/static/headers";

/** Finds the static header rule declared for one exact path pattern. */
function ruleFor(path: string) {
  return Option.getOrThrow(
    Arr.findFirst(STATIC_HEADER_RULES, (rule) => rule.path === path)
  );
}

describe("STATIC_HEADER_RULES", () => {
  it("renders cleanly within Cloudflare static header limits", () => {
    expect(STATIC_HEADER_RULES.length).toBeLessThan(100);
    expect(Result.isSuccess(renderHeadersFile(STATIC_HEADER_RULES))).toBe(true);
  });

  it("caches static 3D media and brand assets without document-only headers", () => {
    for (const path of [
      "/models/*",
      "/environments/*",
      "/textures/*",
      "/logos/*",
    ]) {
      const rule = ruleFor(path);
      expect(rule.headers).toContainEqual({
        key: "Cache-Control",
        value:
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      });
      expect(rule.detach).toContain("Content-Security-Policy");
      expect(rule.detach).toContain("Link");
    }
  });

  it("strips document-only headers from static data answers while preserving ETag revalidation", () => {
    const dataRule = ruleFor("/_data/*");
    expect(dataRule.detach).toContain("Content-Security-Policy");
    expect(dataRule.detach).toContain("X-Llms-Txt");
    expect(
      Arr.some(dataRule.headers, ({ key }) => key === "Cache-Control")
    ).toBe(false);
  });
});
