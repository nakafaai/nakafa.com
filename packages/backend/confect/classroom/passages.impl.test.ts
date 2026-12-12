import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import billingGrantsTable from "@repo/backend/confect/_generated/tables/billingGrants";
import classroomLibraryTable from "@repo/backend/confect/_generated/tables/classroomLibrary";
import classroomPassagesTable from "@repo/backend/confect/_generated/tables/classroomPassages";
import { schoolAccount } from "@repo/backend/confect/billing/tiers";
import { MAX_READ_BYTES } from "@repo/backend/confect/classroom/passages";
import { MAX_CREDITS_PER_RESPONSE } from "@repo/backend/confect/credits/constants";
import { makeBucket, stubBucket } from "@repo/backend/test/bucket";
import {
  forumClass,
  keyedFixture,
  nf,
  period,
} from "@repo/backend/test/classroom";
import { conceptEmbedder, provider } from "@repo/backend/test/gateway";
import { addFile, PDF } from "@repo/backend/test/library";
import { providerStep } from "@repo/backend/test/nina/specialist";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import { TENANCY_NOW } from "@repo/backend/test/tenancy";
import { MockLanguageModelV4 } from "ai/test";
import { Array as Arr, Effect, Option, Struct } from "effect";

vi.mock("@repo/backend/confect/gateway/live", async () => ({
  GatewayLive: (await import("@repo/backend/test/gateway")).GatewayTest,
}));

type Fixture = Effect.Success<typeof tenancyFixture>;

const library = refs.public.classroom.library;
const { build, open, source } = refs.internal.classroom.passages;
const { setPolicy } = refs.public.tenancy.settings;

/** The fetch that R2 answers, stubbed once for the file. */
const fetcher = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetcher);
const bucket = makeBucket();

/** The accounts whose monthly pool credits hold 101 reads at the most one response may cost. */
const POOL_SEATS = Math.ceil(
  (101 * MAX_CREDITS_PER_RESPONSE) / schoolAccount.credits
);

/** Turns Nina on for the school. */
const ninaOn = (fixture: Fixture) =>
  fixture.as("admin").mutation(setPolicy, {
    policy: { key: "nina", value: true },
    slug: nf,
  });

/** The model reads every file as `text`, and the embedder knows one meaning. */
const modelReads = (text: string) => {
  provider.languageModel.mockReturnValue(
    new MockLanguageModelV4({
      doGenerate: providerStep([{ text, type: "text" }]),
    })
  );
  provider.embeddingModel.mockReturnValue(conceptEmbedder([["newton"]]));
};

/** A file a teacher published to a class. */
const published = Effect.fn("test.passages.published")(function* (
  fixture: Fixture
) {
  const term = yield* period(fixture, fixture.units.smp);
  const { classId } = yield* forumClass(fixture, term.id, "X-1");
  const { id } = yield* addFile(
    bucket,
    fixture,
    classId,
    "modul-newton",
    PDF,
    "application/pdf",
    "Modul Newton"
  );
  return { classId, itemId: id };
});

/** The passages stored in a school, oldest first. */
const passages = (fixture: Fixture) =>
  fixture.run(
    Effect.flatMap(DatabaseReader, (reader) =>
      reader
        .table(classroomPassagesTable)
        .index("by_tenantId", (query) =>
          query.eq("tenantId", fixture.tenants.nf)
        )
        .take(300)
    ).pipe(Effect.orDie)
  );

describe("classroom/passages", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
    fetcher.mockImplementation((input, init) => bucket.answer(input, init));
    stubBucket();
  });

  afterEach(() => {
    provider.languageModel.mockReset();
    provider.embeddingModel.mockReset();
  });

  it.effect(
    "reads a published file into sealed passages, and they leave with the file",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        yield* ninaOn(fixture);
        modelReads("Hukum Newton pertama.\n\nHukum Newton kedua.");
        const { classId, itemId } = yield* published(fixture);
        yield* fixture.finishScheduled();

        const rows = yield* passages(fixture);
        expect(rows).toHaveLength(1);
        expect(rows[0]).toMatchObject({ classId, itemId, ordinal: 0 });
        expect(rows[0]?.embedding[0]).toBe(2);
        expect(
          yield* fixture.internal.query(open, {
            ids: Arr.map(rows, (row) => row._id),
          })
        ).toEqual([
          {
            text: "Hukum Newton pertama.\n\nHukum Newton kedua.",
            title: "Modul Newton",
          },
        ]);

        yield* fixture.internal.action(build, { itemId });
        expect(yield* passages(fixture)).toHaveLength(1);

        yield* fixture
          .as("teacher")
          .mutation(library.purge, { classId, itemId, slug: nf });
        expect(yield* passages(fixture)).toEqual([]);
      })
  );

  it.effect("builds nothing for a file whose object left the bucket", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      yield* ninaOn(fixture);
      modelReads("Hukum Newton.");
      const { itemId } = yield* published(fixture);
      bucket.state.objects = {};
      yield* fixture.finishScheduled();
      expect(yield* fixture.internal.action(build, { itemId })).toBeNull();
      expect(yield* passages(fixture)).toEqual([]);
    })
  );

  it.effect("leaves a file out while the school keeps Nina off", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      modelReads("Hukum Newton.");
      yield* published(fixture);
      yield* fixture.finishScheduled();
      expect(yield* passages(fixture)).toEqual([]);
    })
  );

  it.effect("reads no link and no file too large to read", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      yield* ninaOn(fixture);
      modelReads("Hukum Newton.");
      const { classId, itemId } = yield* published(fixture);
      yield* fixture.finishScheduled();
      const link = yield* fixture.as("teacher").mutation(library.addLink, {
        address: "https://nakafa.com",
        classId,
        clientKey: "tautan-nakafa",
        folderId: null,
        slug: nf,
        title: "Tautan",
      });
      expect(
        yield* fixture.internal.query(source, { itemId: link.id })
      ).toBeNull();
      yield* fixture.run(
        Effect.flatMap(DatabaseWriter, (writer) =>
          writer
            .table(classroomLibraryTable)
            .patch(itemId, { byteSize: MAX_READ_BYTES + 1 })
        ).pipe(Effect.orDie)
      );
      expect(yield* fixture.internal.query(source, { itemId })).toBeNull();
    })
  );

  it.effect("leaves a file out when the model cannot read it", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      yield* ninaOn(fixture);
      provider.languageModel.mockReturnValue(
        new MockLanguageModelV4({
          doGenerate: () => Promise.reject(new Error("The model is down.")),
        })
      );
      yield* published(fixture);
      yield* fixture.finishScheduled();
      expect(yield* passages(fixture)).toEqual([]);
    })
  );

  it.effect("stores nothing when the embedding fails", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      yield* ninaOn(fixture);
      modelReads("Hukum Newton.");
      provider.embeddingModel.mockReset();
      yield* published(fixture);
      yield* fixture.finishScheduled();
      expect(yield* passages(fixture)).toEqual([]);
    })
  );

  it.effect(
    "deletes a school's passages when it turns Nina off, and builds them again when it turns her on",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        // The school's plan pays for its 101 files read at once: its accounts'
        // pool credits hold every read's ceiling together.
        yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(billingGrantsTable).insert({
              product: "school",
              tenantId: fixture.tenants.nf,
              scope: { kind: "tenant" },
              seats: POOL_SEATS,
              ninaSeats: POOL_SEATS,
              source: { kind: "contract", contractId: "passages-pool" },
              validFrom: TENANCY_NOW - 1000,
              validTo: TENANCY_NOW + 365 * 24 * 60 * 60 * 1000,
            })
          ).pipe(Effect.orDie)
        );
        yield* ninaOn(fixture);
        modelReads("Hukum Newton.");
        const { itemId } = yield* published(fixture);
        yield* fixture.finishScheduled();
        yield* fixture.run(
          Effect.gen(function* () {
            const reader = yield* DatabaseReader;
            const writer = yield* DatabaseWriter;
            const item = yield* reader.table(classroomLibraryTable).get(itemId);
            if (item.kind !== "file") {
              return yield* Effect.die("The published item is a file.");
            }
            const [row] = yield* reader
              .table(classroomPassagesTable)
              .index("by_itemId", (query) => query.eq("itemId", itemId))
              .take(1);
            yield* Effect.forEach(
              Arr.range(1, 100),
              (index) =>
                Effect.all([
                  writer.table(classroomLibraryTable).insert({
                    ...Struct.omit(item, ["_creationTime", "_id"]),
                    clientKey: `salinan-${index}`,
                  }),
                  writer.table(classroomPassagesTable).insert({
                    ...Option.fromNullishOr(row).pipe(
                      Option.getOrThrow,
                      Struct.omit(["_creationTime", "_id"])
                    ),
                    ordinal: index,
                  }),
                ]),
              { discard: true }
            );
          }).pipe(Effect.orDie)
        );
        expect(yield* passages(fixture)).toHaveLength(101);

        yield* fixture.as("admin").mutation(setPolicy, {
          policy: { key: "nina", value: false },
          slug: nf,
        });
        yield* fixture.finishScheduled();
        expect(yield* passages(fixture)).toEqual([]);

        yield* ninaOn(fixture);
        yield* fixture.finishScheduled();
        expect(yield* passages(fixture)).toHaveLength(101);
      })
  );
});
