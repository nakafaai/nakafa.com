// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Data, Effect, Option } from "effect";
import { answerRequest } from "@/lib/routing/answer.server";
import {
  answer,
  ORIGIN,
  routedNotFound,
  routedRequest,
  router,
  served,
} from "@/lib/routing/test.answer";

/** A failure that one of the readers of the server entry reports. */
class ReaderFailure extends Data.TaggedError("ReaderFailure") {}

vi.hoisted(() => {
  vi.stubEnv("AKSARA_PUBLICATION_TOKEN", "test-publication-token");
  vi.stubEnv("SITE_URL", "https://nakafa.com");
});

const migration = vi.hoisted(() => ({ read: vi.fn() }));
const projected = vi.hoisted(() => ({ read: vi.fn() }));
const refusal = vi.hoisted(() => ({ read: vi.fn() }));
const reporting = vi.hoisted(() => ({ report: vi.fn() }));
const retired = vi.hoisted(() => ({ read: vi.fn() }));
const source = vi.hoisted(() => ({ read: vi.fn() }));

const release = vi.hoisted(() => ({ hasStaticRelease: true }));

const stored = vi.hoisted(() => ({
  answer: vi.fn<(request: Request) => Effect.Effect<Option.Option<Response>>>(),
}));

vi.mock("@/lib/static/serve.server", () => ({
  answerStaticFunction: stored.answer,
}));

vi.mock("@/lib/routing/rendered", async () => {
  const { isBarePath, isRenderedPath } = await import("@/lib/routing/template");
  const { routeRewrite } = await import("@/lib/routing/rewrite");
  /** The Worker's route templates of a stand-in tree, without loading the router. */
  const templates = [
    "/$locale/chat",
    "/$locale/chat/$id",
    "/$locale/search",
    "/$locale/try-out/$country/$exam/$group/$track",
    "/$locale/user/$username",
    "/api/weather",
    "/school/$slug/exams",
  ];
  /** The path that the router reads, after its input rewrite. */
  const routerPath = (url: URL) => routeRewrite.input({ url }).pathname;
  return {
    isBareRoutePath: (url: URL) => isBarePath(routerPath(url), templates),
    isBrowserRoutePath: (url: URL) => routerPath(url) === "/en/home",
    isRenderedRoutePath: (url: URL) =>
      !release.hasStaticRelease || isRenderedPath(routerPath(url), templates),
  };
});

vi.mock("@/lib/llms/index/generate", () => ({
  getLlmsSectionIndexText: (key: string) =>
    Effect.succeed(key === "llms/en" ? "# Locale index" : null),
}));

vi.mock("@/lib/routing/public/migration", () => ({
  readPublicUrlMigrationRedirect: migration.read,
}));

vi.mock("@/lib/routing/public/projected", () => ({
  readProjectedHtmlRouteRejection: projected.read,
}));

vi.mock("@/lib/routing/public/retired", () => ({
  readRetiredPublicRoute: retired.read,
}));

vi.mock("@/lib/routing/public/source", () => ({
  readSourceBackedHtmlRouteRejection: source.read,
}));

vi.mock("@/lib/routing/school/refusal", () => ({
  readSchoolRefusal: refusal.read,
}));

vi.mock("@repo/analytics/reporting", () => ({
  reportUncaughtRequestError: reporting.report,
}));

const assets = vi.hoisted(() => ({
  fetch: vi.fn<(request: Request) => Promise<Response>>(),
}));

vi.mock("cloudflare:workers", () => ({
  /** The platform's assets binding, which the deployed Worker binds and a prerender does not. */
  env: {
    get ASSETS() {
      return release.hasStaticRelease ? assets : undefined;
    },
  },
}));

vi.mock("@tanstack/react-start/server", () => ({
  handleStartError: () => new Response("Start error", { status: 500 }),
}));

beforeEach(() => {
  release.hasStaticRelease = true;
  assets.fetch.mockReset();
  migration.read.mockReset().mockReturnValue(Effect.succeed(null));
  projected.read.mockReset().mockReturnValue(Effect.succeed(null));
  refusal.read.mockReset().mockReturnValue(Effect.succeedNone);
  reporting.report.mockReset().mockReturnValue(Effect.void);
  retired.read.mockReset().mockReturnValue(Effect.succeed(false));
  source.read.mockReset().mockReturnValue(Effect.succeed(null));
  stored.answer.mockReset().mockReturnValue(Effect.succeedNone);
});

describe("decisions before the router", () => {
  it.effect(
    "answers a static function's call from its static answer, not the router",
    () =>
      Effect.gen(function* () {
        stored.answer.mockReturnValue(
          Effect.succeedSome(new Response("stored answer"))
        );
        const { handle, response } = yield* served("/_serverFn/messages");
        expect(yield* Effect.promise(() => response.text())).toBe(
          "stored answer"
        );
        expect(handle).not.toHaveBeenCalled();
      })
  );

  it.effect(
    "answers a try-out set the release does not hold with the static page, not the router",
    () =>
      Effect.gen(function* () {
        assets.fetch.mockResolvedValue(
          new Response("missing", { status: 404 })
        );
        const { handle, response } = yield* served(
          "/en/try-out/indonesia/snbt/2027/utbk/set-1"
        );
        expect(response.status).toBe(404);
        expect(handle).not.toHaveBeenCalled();
      })
  );

  it.effect(
    "moves a trailing slash and a non-public spelling before the router",
    () =>
      Effect.gen(function* () {
        for (const [address, location] of [
          ["/en/articles/belajar/", "/en/articles/belajar"],
          ["/en/curricula/x", "/en/curriculum/x"],
        ] as const) {
          const { handle, response } = yield* served(address);

          expect(response.status).toBe(308);
          expect(response.headers.get("location")).toBe(location);
          expect(handle).not.toHaveBeenCalled();
        }
      })
  );

  it.effect("moves a migrated address before the router", () =>
    Effect.gen(function* () {
      migration.read.mockReturnValue(
        Effect.succeed({ destination: "/de/articles/politik", status: 308 })
      );
      const response = yield* answer("/de/articles/politics");
      expect(response.status).toBe(308);
      expect(response.headers.get("location")).toBe("/de/articles/politik");
      expect(response.headers.get("vary")).toBeNull();
    })
  );

  it.effect("moves a moved address before the router", () =>
    Effect.gen(function* () {
      const response = yield* answer("/en/settings");
      expect(response.status).toBe(308);
      expect(response.headers.get("location")).toBe("/en/user/settings");
    })
  );

  it.effect(
    "answers a removed address and a retired family with 410 Gone, and moves a locale-less one that has a successor in one hop",
    () =>
      Effect.gen(function* () {
        retired.read.mockImplementation(({ pathname }) =>
          Effect.succeed(pathname === "/en/tryout/old")
        );
        migration.read.mockImplementation(({ pathname }) =>
          Effect.succeed(
            pathname === "/en/subject/high-school/12/mathematics/x/y"
              ? { destination: "/en/subjects/mathematics/x/y", status: 308 }
              : null
          )
        );
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        for (const address of [
          "/en/tryout/old",
          "/id/latihan/snbt/penalaran-matematika/tryout-2026/set-6/soal-2",
          "/exercises/high-school/snbt/quantitative-knowledge/try-out/2026/set-2/4",
          "/sitemap/material_id_f29.xml",
        ]) {
          const { handle, response } = yield* served(address);
          expect(response.status, address).toBe(410);
          expect(handle).not.toHaveBeenCalled();
        }

        const moved = yield* answer("/subject/high-school/12/mathematics/x/y", {
          headers: { "Accept-Language": "en-US" },
        });
        expect(moved.status).toBe(307);
        expect(moved.headers.get("location")).toBe(
          "/en/subjects/mathematics/x/y"
        );
      })
  );

  it.effect(
    "answers a page in a locale that no Worker route renders before any content read",
    () =>
      Effect.gen(function* () {
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        const { handle, response } = yield* served("/en/nonexistent-page");
        expect(response.status).toBe(404);
        expect(response.headers.get("cache-control")).toBe("no-store");
        expect(source.read).not.toHaveBeenCalled();
        expect(projected.read).not.toHaveBeenCalled();
        expect(handle).not.toHaveBeenCalled();
      })
  );

  it.effect(
    "answers a rendered route that the projection rejects with its own not-found page",
    () =>
      Effect.gen(function* () {
        projected.read.mockReturnValue(Effect.succeed("en"));
        const { handle } = yield* served("/en/search");
        expect(Option.isSome(routedNotFound(handle))).toBe(true);
        expect(projected.read).toHaveBeenCalledWith({
          hasAttemptCapability: false,
          pathname: "/en/search",
        });
      })
  );

  it.effect(
    "answers a locale path that no route renders with the static page",
    () =>
      Effect.gen(function* () {
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        for (const address of [
          "/en/wp-login.php",
          "/en/articles/gone-xyz.md",
        ]) {
          const { handle, response } = yield* served(address);
          expect(response.status).toBe(404);
          expect(handle).not.toHaveBeenCalled();
        }
        expect(assets.fetch).toHaveBeenCalledTimes(2);
      })
  );

  it.effect(
    "answers a rejection of a rendered route with its own not-found page",
    () =>
      Effect.gen(function* () {
        source.read.mockReturnValue(Effect.succeed("en"));
        const { handle, response } = yield* served("/en/search");
        expect(response.headers.get("content-language")).toBe("en");
        expect(routedRequest(handle).url).toBe(`${ORIGIN}/en/search`);
        expect(Option.isSome(routedNotFound(handle))).toBe(true);
      })
  );

  it.effect(
    "renders an unknown address when the build has no static release",
    () =>
      Effect.gen(function* () {
        release.hasStaticRelease = false;
        const { handle, response } = yield* served("/.env");
        expect(response.status).toBe(200);
        expect(assets.fetch).not.toHaveBeenCalled();
        expect(handle).toHaveBeenCalledTimes(1);
      })
  );

  it.effect("answers a browser-only page with the shell, before any read", () =>
    Effect.gen(function* () {
      assets.fetch.mockResolvedValue(new Response("shell"));
      const { handle, response } = yield* served("/en/home");
      expect(response.status).toBe(200);
      expect(yield* Effect.promise(() => response.text())).toBe("shell");
      expect(handle).not.toHaveBeenCalled();
      expect(retired.read).not.toHaveBeenCalled();
    })
  );

  it.effect("renders a locale path that a Worker route template names", () =>
    Effect.gen(function* () {
      const { handle, response } = yield* served("/en/chat");

      expect(response.status).toBe(200);
      expect(routedRequest(handle).url).toBe(`${ORIGIN}/en/chat`);
      expect(Option.isNone(routedNotFound(handle))).toBe(true);
    })
  );

  it.effect(
    "answers a school tree path and a raw user address with the static not-found page",
    () =>
      Effect.gen(function* () {
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        for (const address of [
          "/en/school/harapan/exams",
          "/en/user/abc123",
          "/en/user/abc123.md",
        ]) {
          const { handle, response } = yield* served(address);

          expect(response.status).toBe(404);
          expect(handle).not.toHaveBeenCalled();
        }
      })
  );

  it.effect("answers a refused school page with the not-found page", () =>
    Effect.gen(function* () {
      refusal.read.mockReturnValue(Effect.succeedSome("id"));

      const { handle } = yield* served("/en/search");

      expect(routedRequest(handle).url).toBe(`${ORIGIN}/en/search`);
      expect(routedNotFound(handle)).toStrictEqual(
        Option.some({ locale: "id", school: false })
      );
    })
  );

  it.effect(
    "answers a refused school page with the static not-found page for a school host before its migration, and a school file with the static page before any read",
    () =>
      Effect.gen(function* () {
        refusal.read.mockReturnValue(Effect.succeedSome("id"));
        migration.read.mockReturnValue(
          Effect.succeed({ destination: "/en/@nabil/chat", status: 308 })
        );
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        const handle = router();

        const response = yield* answerRequest(
          new Request("https://harapan.nakafa.com/en/user/abc123/chat", {
            headers: { host: "harapan.nakafa.com" },
          }),
          handle
        );

        expect(response.status).toBe(404);
        expect(assets.fetch.mock.lastCall?.[0].url).toBe(
          "https://harapan.nakafa.com/_notfound/school/id"
        );
        expect(yield* Effect.promise(() => response.text())).toBe(
          "<h1>Not found</h1>"
        );
        expect(handle).not.toHaveBeenCalled();
        expect(migration.read).not.toHaveBeenCalled();
        assets.fetch.mockResolvedValueOnce(new Response("<h1>Not found</h1>"));
        const file = yield* answerRequest(
          new Request("https://harapan.nakafa.com/.env", {
            headers: { host: "harapan.nakafa.com" },
          }),
          handle
        );
        expect(file.status).toBe(404);
        expect(refusal.read).toHaveBeenCalledOnce();
      })
  );

  it.effect(
    "moves a host that names no school to the main site and answers host-scoped robots.txt",
    () =>
      Effect.gen(function* () {
        const { handle, response } = yield* served(
          "/en/articles/belajar?ref=app",
          { headers: { host: "www.nakafa.com" } }
        );
        expect(response.status).toBe(307);
        expect(response.headers.get("location")).toBe(
          `${ORIGIN}/en/articles/belajar?ref=app`
        );
        expect(handle).not.toHaveBeenCalled();
        const robots = yield* served("/robots.txt", {
          headers: { host: "demo.nakafa.com" },
        });
        expect(yield* Effect.promise(() => robots.response.text())).toBe(
          "User-Agent: *\nDisallow: /\n"
        );
        expect(robots.handle).not.toHaveBeenCalled();
      })
  );
});

describe("locale redirects", () => {
  it.effect(
    "answers the root in the locale that the request names with a 307",
    () =>
      Effect.gen(function* () {
        const { handle, response } = yield* served("/", {
          headers: { "accept-language": "id-ID,id;q=0.9" },
        });

        expect(response.status).toBe(307);
        expect(response.headers.get("location")).toBe("/id");
        expect(response.headers.get("vary")).toContain("Language, Cookie");
        expect(handle).not.toHaveBeenCalled();
      })
  );

  it.effect(
    "opens a bare page and a School page without its locale in the visitor's locale or Indonesian",
    () =>
      Effect.gen(function* () {
        for (const [address, language, location] of [
          ["/quran/2?ref=app", "id-ID,id;q=0.9", "/id/quran/2?ref=app"],
          ["/quran/2", "fr-FR,fr;q=0.9", "/id/quran/2"],
          ["/about", "id", "/en/about"],
          ["/school/pricing?plan=pro", "de", "/de/school/pricing?plan=pro"],
        ] as const) {
          const response = yield* answer(address, {
            headers: { "accept-language": language },
          });
          expect(response.headers.get("location")).toBe(location);
        }
      })
  );

  it.effect(
    "answers a bare file and an unserved locale with the static page",
    () =>
      Effect.gen(function* () {
        assets.fetch.mockResolvedValue(new Response("<h1>Not found</h1>"));
        for (const address of [
          "/wp-login.php",
          "/fr/subjects",
          "/EN",
          "/unknown-bare-path",
        ]) {
          const { handle, response } = yield* served(address);
          expect(response.status).toBe(404);
          expect(handle).not.toHaveBeenCalled();
        }
      })
  );

  it.effect(
    "leaves a School host's page and a Worker route to the router",
    () =>
      Effect.gen(function* () {
        const handle = router();
        yield* answerRequest(
          new Request("https://harapan.nakafa.com/exams"),
          handle
        );
        expect(routedRequest(handle).url).toBe(
          "https://harapan.nakafa.com/exams"
        );
        const { handle: api } = yield* served("/api/weather");
        expect(api).toHaveBeenCalledTimes(1);
      })
  );
});

describe("failures", () => {
  it.effect("fails with the entry's error when a reader fails", () =>
    Effect.gen(function* () {
      const cases = [
        { address: "/en/tryout/old", reader: retired.read },
        { address: "/de/articles/politics", reader: migration.read },
        { address: "/en/search", reader: source.read },
        { address: "/en/search", reader: projected.read },
      ];
      for (const { address, reader } of cases) {
        reader.mockReturnValueOnce(Effect.fail(new ReaderFailure()));

        const error = yield* Effect.flip(answer(address));

        expect(error._tag).toBe("UncaughtRequestError");
      }
    })
  );
});
