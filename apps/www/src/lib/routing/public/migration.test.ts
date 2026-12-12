// @vitest-environment node
import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { readPublicUrlMigrationRedirect } from "@/lib/routing/public/migration";
import { activateTestRelease } from "@/test/active";
import { resetTestRuntimeCache } from "@/test/store";

const readNakafaRuntimeQueryMock = vi.hoisted(() => vi.fn());
const articleMocks = vi.hoisted(() => ({
  hasCategory: vi.fn(),
  readActiveRoute: vi.fn(),
}));
vi.mock("@confect/js", async (importOriginal) => {
  const { HttpClient } = await importOriginal<typeof import("@confect/js")>();
  return {
    HttpClient: {
      ...HttpClient,
      layer: (...args: Parameters<typeof HttpClient.layer>) =>
        Layer.effect(
          HttpClient.HttpClient,
          Effect.gen(function* () {
            const client = yield* HttpClient.HttpClient;
            return {
              ...client,
              query: readNakafaRuntimeQueryMock,
            };
          })
        ).pipe(Layer.provide(HttpClient.layer(...args))),
    },
  };
});
vi.mock(
  "@/lib/content/published/active",
  async () => (await import("@/test/active")).testActiveModule
);
vi.mock(
  "@/lib/content/store/memory",
  async () => (await import("@/test/store")).testRuntimeCacheModule
);
vi.mock("@/lib/content/article/category", () => ({
  hasPublishedArticleCategory: articleMocks.hasCategory,
}));
vi.mock("@/lib/content/published/route", () => ({
  readActiveContentRoute: articleMocks.readActiveRoute,
}));
const readTryoutRedirectMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/routing/public/tryout", () => ({
  readTryoutRedirect: readTryoutRedirectMock,
}));
const readMovedPathMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/routing/public/moved.server", () => ({
  readMovedPath: readMovedPathMock,
}));
describe("public URL migration redirects", () => {
  beforeEach(() => {
    resetTestRuntimeCache();
    activateTestRelease("release-test");
    readNakafaRuntimeQueryMock.mockReset();
    articleMocks.hasCategory.mockReset();
    articleMocks.readActiveRoute.mockReset();
    readTryoutRedirectMock.mockReset();
    readTryoutRedirectMock.mockReturnValue(Effect.succeed(null));
    readMovedPathMock.mockReset();
    readMovedPathMock.mockReturnValue(Effect.succeedNone);
  });
  it.effect("redirects a retired try-out section to its live successor", () =>
    Effect.gen(function* () {
      const successor =
        "/id/try-out/indonesia/snbt/2027/set-1/literasi-dalam-bahasa-inggris";
      readTryoutRedirectMock.mockReturnValueOnce(
        Effect.succeed({ destination: successor, status: 308 })
      );
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: false,
        method: "GET",
        pathname: "/id/try-out/indonesia/snbt/2027/set-1/bahasa-inggris",
      });
      expect(redirect).toEqual({ destination: successor, status: 308 });
      expect(readNakafaRuntimeQueryMock).not.toHaveBeenCalled();
    })
  );
  it.effect("passes a temporary try-out redirect on with its status", () =>
    Effect.gen(function* () {
      const redirect = {
        destination: "/en/try-out/indonesia/snbt/2027/set-1",
        status: 307,
      };
      readTryoutRedirectMock.mockReturnValueOnce(Effect.succeed(redirect));
      expect(
        yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname: "/en/try-out/indonesia/snbt/set-1",
        })
      ).toEqual(redirect);
    })
  );
  it.effect("keeps a try-out attempt on the route it was frozen to", () =>
    Effect.gen(function* () {
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: true,
        method: "GET",
        pathname: "/id/try-out/indonesia/snbt/2027/set-1/bahasa-inggris",
      });
      expect(redirect).toBeNull();
      expect(readTryoutRedirectMock).not.toHaveBeenCalled();
    })
  );
  it.effect(
    "redirects a retired lesson section to its successor in its locale's lesson map",
    () =>
      Effect.gen(function* () {
        readMovedPathMock.mockReturnValueOnce(
          Effect.succeedSome(
            "subjects/physics/electronics/thermionic-emission-and-cathode-rays"
          )
        );
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname:
            "/en/subjects/physics/electronics/electrons-diodes-and-transistors",
        });
        expect(redirect).toEqual({
          destination:
            "/en/subjects/physics/electronics/thermionic-emission-and-cathode-rays",
          status: 308,
        });
        expect(readMovedPathMock).toHaveBeenCalledExactlyOnceWith(
          "/_moved/lesson/en.json",
          "subjects/physics/electronics/electrons-diodes-and-transistors"
        );
      })
  );
  it.effect(
    "redirects a retired subject lesson to its successor in the release's map",
    () =>
      Effect.gen(function* () {
        readMovedPathMock.mockReturnValueOnce(
          Effect.succeedSome(
            "materi/matematika/lingkaran/sudut-pusat-dan-sudut-keliling"
          )
        );
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname:
            "/id/subject/high-school/11/mathematics/circle/central-angle-and-inscribed-angle",
        });
        expect(redirect).toEqual({
          destination:
            "/id/materi/matematika/lingkaran/sudut-pusat-dan-sudut-keliling",
          status: 308,
        });
        expect(readMovedPathMock).toHaveBeenCalledWith(
          "/_moved/subject/id.json",
          "material/lesson/mathematics/circle/central-angle-and-inscribed-angle"
        );
        expect(readNakafaRuntimeQueryMock).not.toHaveBeenCalled();
      })
  );
  it.effect(
    "redirects a lesson under the earlier senior-high-school spelling of its level",
    () =>
      Effect.gen(function* () {
        readMovedPathMock.mockReturnValueOnce(
          Effect.succeedSome(
            "materi/matematika/vektor-dan-operasinya/vektor-dan-sistem-koordinat"
          )
        );
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname:
            "/id/subject/senior-high-school/10/mathematics/vector-operations/vector-coordinate-system",
        });
        expect(redirect).toEqual({
          destination:
            "/id/materi/matematika/vektor-dan-operasinya/vektor-dan-sistem-koordinat",
          status: 308,
        });
        expect(readMovedPathMock).toHaveBeenCalledWith(
          "/_moved/subject/id.json",
          "material/lesson/mathematics/vector-operations/vector-coordinate-system"
        );
      })
  );
  it.effect.each([
    {
      appLocale: "id",
      contentKey:
        "material/lesson/mathematics/statistics-foundations/histogram",
      pathname: "/id/subject/high-school/10/mathematics/statistics/histogram",
      publicPath: "materi/matematika/statistika-dasar/histogram",
    },
    {
      appLocale: "en",
      contentKey:
        "material/lesson/mathematics/statistics-regression/scatter-diagram",
      pathname:
        "/en/subject/high-school/11/mathematics/statistics/scatter-diagram",
      publicPath: "subjects/mathematics/statistics-regression/scatter-diagram",
    },
  ])(
    "redirects the source-proven statistics topic split for $pathname",
    ({ appLocale, contentKey, pathname, publicPath }) =>
      Effect.gen(function* () {
        readMovedPathMock.mockReturnValueOnce(Effect.succeedSome(publicPath));
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname,
        });
        expect(redirect).toEqual({
          destination: `/${appLocale}/${publicPath}`,
          status: 308,
        });
        expect(readMovedPathMock).toHaveBeenCalledWith(
          `/_moved/subject/${appLocale}.json`,
          contentKey
        );
      })
  );
  it.effect.each([
    ["/de/articles/politics", "/de/articles/politik"],
    [
      "/de/articles/politics/regional-elections-turmoil",
      "/de/articles/politik/pilkada-2024-gerichtsurteile-und-kandidaturen",
    ],
    [
      "/de/articles/politics/pork-barrel-politics-power",
      "/de/articles/politik/sozialhilfe-und-wahlpolitische-anreize",
    ],
    [
      "/de/articles/politics/nepotism-in-political-governance",
      "/de/articles/politik/nepotismus-und-politische-verantwortung",
    ],
    [
      "/de/articles/politics/merah-putih-cabinet-analysis",
      "/de/articles/politik/kabinett-merah-putih-und-koalitionspolitik",
    ],
    [
      "/de/articles/politics/kim-plus-empty-box",
      "/de/articles/politik/kim-plus-und-das-leere-feld",
    ],
    [
      "/de/articles/politics/flawed-legal-geopolitics",
      "/de/articles/politik/nusantara-rechtsgrundlage-und-sicherheit",
    ],
    [
      "/de/articles/politics/dynastic-politics-asian-values",
      "/de/articles/politik/politische-dynastien-und-asiatische-werte",
    ],
  ])("redirects exposed German article URL %s", ([pathname, expected]) =>
    Effect.gen(function* () {
      articleMocks.hasCategory
        .mockReturnValueOnce(Effect.succeed(false))
        .mockReturnValueOnce(Effect.succeed(true));
      articleMocks.readActiveRoute
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: "release-current",
            kind: "missing",
          })
        )
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: "release-current",
            kind: "found",
          })
        );
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: false,
        method: "GET",
        pathname,
      });
      expect(redirect).toEqual({ destination: expected, status: 308 });
      expect(readNakafaRuntimeQueryMock).not.toHaveBeenCalled();
    })
  );
  it.effect("redirects HEAD requests for an exposed article category", () =>
    Effect.gen(function* () {
      articleMocks.hasCategory
        .mockReturnValueOnce(Effect.succeed(false))
        .mockReturnValueOnce(Effect.succeed(true));
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: false,
        method: "HEAD",
        pathname: "/de/articles/politics",
      });
      expect(redirect).toEqual({
        destination: "/de/articles/politik",
        status: 308,
      });
    })
  );
  it.effect("keeps article routes owned by a recovered signed release", () =>
    Effect.gen(function* () {
      articleMocks.readActiveRoute
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: "release-recovery",
            kind: "found",
          })
        )
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: "release-recovery",
            kind: "missing",
          })
        );
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: false,
        method: "GET",
        pathname: "/de/articles/politics/regional-elections-turmoil",
      });
      expect(redirect).toBeNull();
    })
  );
  it.effect("keeps category routes owned by a recovered signed release", () =>
    Effect.gen(function* () {
      articleMocks.hasCategory
        .mockReturnValueOnce(Effect.succeed(true))
        .mockReturnValueOnce(Effect.succeed(false));
      const redirect = yield* readPublicUrlMigrationRedirect({
        hasAttemptCapability: false,
        method: "HEAD",
        pathname: "/de/articles/politics",
      });
      expect(redirect).toBeNull();
    })
  );
  it.effect(
    "does not redirect an article without active signed ownership",
    () =>
      Effect.gen(function* () {
        articleMocks.readActiveRoute.mockReturnValue(
          Effect.succeed({
            activeReleaseId: null,
            kind: "unmanaged",
          })
        );
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname: "/de/articles/politics/regional-elections-turmoil",
        });
        expect(redirect).toBeNull();
        expect(articleMocks.readActiveRoute).toHaveBeenCalledTimes(2);
      })
  );
  it.effect.each([
    {
      previousId: "release-previous",
      previousKind: "missing",
      successorId: "release-next",
      successorKind: "found",
    },
    {
      previousId: null,
      previousKind: "unmanaged",
      successorId: "release-next",
      successorKind: "missing",
    },
    {
      previousId: "release-previous",
      previousKind: "found",
      successorId: null,
      successorKind: "unmanaged",
    },
  ])("rejects redirect reads spanning different publications", (state) =>
    Effect.gen(function* () {
      articleMocks.readActiveRoute
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: state.previousId,
            kind: state.previousKind,
          })
        )
        .mockReturnValueOnce(
          Effect.succeed({
            activeReleaseId: state.successorId,
            kind: state.successorKind,
          })
        );
      expect(
        yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "GET",
          pathname: "/de/articles/politics/regional-elections-turmoil",
        }).pipe(Effect.flip)
      ).toMatchObject({
        _tag: "PublishedReleaseMismatchError",
        actualReleaseId: state.successorId,
        expectedReleaseId: state.previousId,
      });
      expect(articleMocks.readActiveRoute).toHaveBeenCalledTimes(2);
    })
  );
  it.effect(
    "does not redirect a lesson that the release's map does not hold",
    () =>
      Effect.gen(function* () {
        const redirect = yield* readPublicUrlMigrationRedirect({
          hasAttemptCapability: false,
          method: "HEAD",
          pathname:
            "/en/subject/high-school/11/mathematics/circle/central-angle-and-inscribed-angle",
        });
        expect(redirect).toBeNull();
        expect(readMovedPathMock).toHaveBeenCalledOnce();
      })
  );
  it.effect.each([
    {
      hasAttemptCapability: false,
      method: "POST",
      pathname:
        "/en/subject/high-school/11/mathematics/circle/central-angle-and-inscribed-angle",
    },
    {
      hasAttemptCapability: false,
      method: "POST",
      pathname: "/de/articles/politics",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname:
        "/fr/subject/high-school/11/mathematics/circle/central-angle-and-inscribed-angle",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname:
        "/de/subject/high-school/11/mathematics/statistics/scatter-diagram",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname:
        "/en/subject/high-school/9/mathematics/statistics/scatter-diagram",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname: "/en/subject/high-school/11/mathematics/circle",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname:
        "/en/subject/high-school/11/mathematics/circle/central-angle/extra",
    },
    {
      hasAttemptCapability: false,
      method: "GET",
      pathname: "/en/subject/high-school/11/mathematics/circle/NotAContentKey",
    },
  ])("ignores a non-migration request", (request) =>
    Effect.gen(function* () {
      const redirect = yield* readPublicUrlMigrationRedirect(request);
      expect(redirect).toBeNull();
      expect(readMovedPathMock).not.toHaveBeenCalled();
      expect(articleMocks.hasCategory).not.toHaveBeenCalled();
    })
  );
});
