// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Schema } from "effect";
import { MovedMapJson, readMovedMaps } from "@/lib/routing/public/moved";

const sitemap = vi.hoisted(() => ({
  buckets: vi.fn(),
  page: vi.fn(),
}));

vi.mock("@/lib/content/material/sitemap", () => ({
  readPublishedMaterialBuckets: sitemap.buckets,
  readPublishedMaterialSitemap: sitemap.page,
}));

/** One page of the material sitemap with the given routes: each its content key, public path and former paths. */
function page(
  routes: readonly (readonly [string, string, readonly string[]])[]
) {
  return Effect.succeed({
    routes: Arr.map(routes, ([contentKey, publicPath, formerPaths]) => ({
      contentKey,
      formerPaths,
      lastModified: "2026-10-30",
      publicPath,
    })),
  });
}

/** Decodes the map that one artifact holds. */
const decodeMap = (artifact: { readonly text: string } | undefined) =>
  Schema.decodeEffect(MovedMapJson)(artifact?.text ?? "");

beforeEach(() => {
  sitemap.buckets.mockReset();
  sitemap.page.mockReset();
  sitemap.buckets.mockReturnValue(
    Effect.succeed({ activeReleaseId: "release", buckets: ["a", "b"] })
  );
});

describe("readMovedMaps", () => {
  it.effect(
    "moves each former lesson path to its successor, and each subject lesson by content key, from one read",
    () =>
      Effect.gen(function* () {
        sitemap.page.mockReturnValue(
          page([
            [
              "material/lesson/physics/electronics/electron",
              "materi/fisika/elektronika/emisi-termionik-dan-sinar-katode",
              ["materi/fisika/elektronika/elektron-dioda-dan-transistor"],
            ],
            [
              "material/lesson/physics/motion/speed",
              "materi/fisika/gerak/kelajuan",
              [],
            ],
          ])
        );

        const [lessons, subjects] = yield* readMovedMaps("id");

        expect(lessons?.path).toBe("_moved/lesson/id.json");
        expect(yield* decodeMap(lessons)).toEqual({
          "materi/fisika/elektronika/elektron-dioda-dan-transistor":
            "materi/fisika/elektronika/emisi-termionik-dan-sinar-katode",
        });
        expect(subjects?.path).toBe("_moved/subject/id.json");
        expect(yield* decodeMap(subjects)).toEqual({
          "material/lesson/physics/electronics/electron":
            "materi/fisika/elektronika/emisi-termionik-dan-sinar-katode",
          "material/lesson/physics/motion/speed":
            "materi/fisika/gerak/kelajuan",
        });
        expect(sitemap.page).toHaveBeenCalledOnce();
        expect(sitemap.page).toHaveBeenCalledWith("id", ["a", "b"]);
      })
  );

  it.effect(
    "writes only the lesson map in a locale that never had the subject namespace",
    () =>
      Effect.gen(function* () {
        sitemap.page.mockReturnValue(
          page([
            [
              "material/lesson/physics/electronics/electron",
              "faecher/physik/elektronik/gluehemission-und-kathodenstrahlen",
              ["faecher/physik/elektronik/elektronen-dioden-und-transistoren"],
            ],
          ])
        );

        const artifacts = yield* readMovedMaps("de");

        expect(Arr.map(artifacts, ({ path }) => path)).toEqual([
          "_moved/lesson/de.json",
        ]);
        expect(yield* decodeMap(artifacts[0])).toEqual({
          "faecher/physik/elektronik/elektronen-dioden-und-transistoren":
            "faecher/physik/elektronik/gluehemission-und-kathodenstrahlen",
        });
      })
  );

  it.effect("fails when a sitemap page of the release is gone", () =>
    Effect.gen(function* () {
      sitemap.page.mockReturnValue(Effect.succeed(null));

      const error = yield* Effect.flip(readMovedMaps("en"));

      expect(error).toMatchObject({
        _tag: "PublishedProjectionError",
        appLocale: "en",
        publicPath: "/_moved/lesson/en.json",
      });
    })
  );
});
