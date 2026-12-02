// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { readTryoutSetRoute } from "@/components/tryout/route/attempt.server";

const mocks = vi.hoisted(() => ({
  readTryoutRouteHead: vi.fn(),
  readTryoutSetPage: vi.fn(),
}));

vi.mock("@repo/internationalization/src/translator", () => ({
  readServerTranslator: () =>
    Promise.resolve(
      (
        key: string,
        values?: {
          readonly count?: number;
          readonly exam?: string;
          readonly set?: string;
        }
      ) =>
        values === undefined
          ? key
          : `${key} ${values.count} ${values.set}, ${values.exam}`
    ),
}));
vi.mock("@/components/tryout/catalog/source.server", () => ({
  readTryoutSetPage: mocks.readTryoutSetPage,
}));
vi.mock("@/components/tryout/route/metadata.server", () => ({
  readTryoutRouteHead: mocks.readTryoutRouteHead,
}));

const SET = "try-out/id/snbt/2027/utbk/set-1";
const head = {
  canonicalPath: `/en/${SET}`,
  description: "Set 1",
  image: "og-url",
  indexable: true,
  title: "Set 1",
};
const address = {
  country: "id",
  exam: "snbt",
  group: "2027",
  locale: "en",
  set: "set-1",
  track: "utbk",
} as const;
const catalogSet = {
  entrySection: { sectionKey: "section-1" },
  exam: { title: "SNBT" },
  group: { title: "2027" },
  set: {
    publicPath: SET,
    questionCount: 160,
    title: "Set 1",
  },
  sections: [{ publicPath: `${SET}/section-1` }],
  track: { title: "UTBK" },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readTryoutSetPage.mockReturnValue(Effect.succeed(catalogSet));
  mocks.readTryoutRouteHead.mockReturnValue(Effect.succeedSome(head));
});

describe("readTryoutSetRoute", () => {
  it.effect("answers the set's catalog view with the set to start", () =>
    Effect.gen(function* () {
      expect(yield* readTryoutSetRoute(address)).toMatchObject({
        head: {
          ...head,
          description: "set-metadata-description 160 Set 1, SNBT 2027 UTBK",
          indexable: false,
          title: "set-search-title 160 Set 1, SNBT 2027 UTBK",
        },
        kind: "catalog",
        page: catalogSet,
        restartTarget: {
          entrySection: { sectionKey: "section-1" },
          setPublicPath: SET,
        },
        route: address,
      });
      expect(mocks.readTryoutSetPage).toHaveBeenCalledExactlyOnceWith(
        "en",
        SET
      );
    })
  );

  it.effect("keeps the description a set was published with", () =>
    Effect.gen(function* () {
      mocks.readTryoutSetPage.mockReturnValueOnce(
        Effect.succeed({
          ...catalogSet,
          set: { ...catalogSet.set, description: "Written for this set." },
        })
      );

      expect(yield* readTryoutSetRoute(address)).toMatchObject({
        head: { description: "Written for this set." },
      });
    })
  );

  it.effect(
    "answers not found when the catalog has no set page or no head",
    () =>
      Effect.gen(function* () {
        mocks.readTryoutSetPage.mockReturnValueOnce(Effect.void);
        expect(yield* readTryoutSetRoute(address)).toEqual({
          kind: "notFound",
        });

        mocks.readTryoutRouteHead.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readTryoutSetRoute(address)).toEqual({
          kind: "notFound",
        });
      })
  );
});
