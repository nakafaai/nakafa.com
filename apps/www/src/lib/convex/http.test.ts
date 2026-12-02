// @vitest-environment node

import { HttpClient } from "@confect/js";
import { afterEach, describe, expect, it } from "@effect/vitest";
import contentRelease from "@repo/backend/confect/_generated/refs/contentRelease";
import onboarding from "@repo/backend/confect/_generated/refs/onboarding";
import { encodeJsonText } from "@repo/utilities/json";
import {
  Duration,
  Effect,
  Exit,
  Fiber,
  Layer,
  Logger,
  MutableList,
  Option,
} from "effect";
import { TestClock } from "effect/testing";
import {
  ConvexGatewayFailure,
  failAtGateway,
  httpLayer,
  withQueryRetry,
} from "@/lib/convex/http";

const DEPLOYMENT_URL = "https://example.convex.cloud";

vi.mock("@/env.public", () => ({
  clientEnv: { VITE_CONVEX_URL: "https://example.convex.cloud" },
}));

const queryMock = vi.hoisted(() => vi.fn());
const mutationMock = vi.hoisted(() => vi.fn());

/** A real client whose query and mutation answers come from the test. */
const scripted = Layer.effect(
  HttpClient.HttpClient,
  Effect.map(HttpClient.HttpClient, (client) => ({
    ...client,
    mutation: mutationMock,
    query: queryMock,
  }))
).pipe(Layer.provide(HttpClient.layer(DEPLOYMENT_URL)));

/** A request Convex refused with one HTTP API error code. */
function refused(code: string) {
  return new HttpClient.HttpClientError({
    cause: new Error(encodeJsonText({ code, message: "Try again later." })),
  });
}

/** A connection that closed before Convex answered, as Undici reports it. */
function dropped() {
  return new HttpClient.HttpClientError({
    cause: new TypeError("terminated", {
      cause: Object.assign(new Error("other side closed"), {
        code: "UND_ERR_SOCKET",
      }),
    }),
  });
}

/** A gateway that answered in Convex's place. */
function gateway(status: number) {
  return new HttpClient.HttpClientError({
    cause: new ConvexGatewayFailure({ status }),
  });
}

/**
 * One lazy query, like Confect's: each run sends a new request and receives
 * the next scripted outcome.
 */
function scriptQuery<E>(...outcomes: Effect.Effect<unknown, E>[]) {
  let runs = 0;
  queryMock.mockReturnValueOnce(
    Effect.suspend(() => {
      runs += 1;
      return outcomes[Math.min(runs, outcomes.length) - 1] ?? Effect.void;
    })
  );
  return { runs: () => runs };
}

/**
 * Runs one query through the retrying client while the test clock passes
 * `elapsed`, which must cover every attempt the scenario makes.
 */
function runQuery(
  messages: MutableList.MutableList<unknown> = MutableList.make(),
  elapsed = Duration.seconds(2)
) {
  return Effect.gen(function* () {
    const fiber = yield* Effect.forkChild(
      Effect.flatMap(HttpClient.HttpClient, (client) =>
        client.query(contentRelease.quran.surahs, {})
      ).pipe(
        Effect.provide(
          Layer.mergeAll(
            withQueryRetry(scripted),
            Logger.layer([
              Logger.make(({ message }) => {
                MutableList.append(messages, message);
              }),
            ])
          )
        ),
        Effect.exit
      )
    );
    yield* TestClock.adjust(elapsed);
    return yield* Fiber.join(fiber);
  });
}

/** How many times a query that always fails with this error runs before the failure is final. */
function runsBeforeFailure<E>(failure: E) {
  return Effect.gen(function* () {
    const query = scriptQuery(Effect.fail(failure));
    yield* runQuery();
    return query.runs();
  });
}

afterEach(() => {
  queryMock.mockReset();
  mutationMock.mockReset();
});

describe("failAtGateway", () => {
  it.each([502, 503, 504])("names a gateway's %i", async (status) => {
    const send = vi.fn<typeof fetch>();
    send.mockResolvedValueOnce(new Response("bad gateway", { status }));

    await expect(
      failAtGateway(send)("https://example.convex.cloud")
    ).rejects.toEqual(new ConvexGatewayFailure({ status }));
  });

  it("hands Convex's own answers to the client, its error statuses included", async () => {
    const send = vi.fn<typeof fetch>();
    send.mockResolvedValueOnce(new Response("refused", { status: 500 }));

    const response = await failAtGateway(send)("https://example.convex.cloud");

    expect(response.status).toBe(500);
  });
});

describe("Convex HTTP query retries", () => {
  it.effect("reads again after a gateway answers in Convex's place", () =>
    Effect.gen(function* () {
      const script = scriptQuery(
        Effect.fail(gateway(502)),
        Effect.fail(gateway(504)),
        Effect.succeed([])
      );

      const exit = yield* runQuery();

      expect(Exit.isSuccess(exit)).toBe(true);
      expect(script.runs()).toBe(3);
    })
  );

  it.effect("retries queries Convex refused or never answered", () =>
    Effect.gen(function* () {
      const query = scriptQuery(
        Effect.fail(refused("ExpiredInQueue")),
        Effect.fail(dropped()),
        Effect.succeed("surahs")
      );

      expect(yield* runQuery()).toStrictEqual(Exit.succeed("surahs"));
      expect(query.runs()).toBe(3);
    })
  );

  it.effect("fails a query that never answers after three attempts", () =>
    Effect.gen(function* () {
      const query = scriptQuery(Effect.never, Effect.never, Effect.never);
      const messages = MutableList.make<unknown>();

      // Three attempts of ten seconds, with the 500 ms and 1 s delays between them.
      const exit = yield* runQuery(messages, Duration.millis(31_500));
      expect(Option.getOrUndefined(Exit.findErrorOption(exit))).toMatchObject({
        _tag: "HttpClientError",
        cause: { _tag: "QueryDeadline" },
      });
      expect(query.runs()).toBe(3);
      expect(MutableList.toArray(messages)).toEqual([
        ["A Convex query failed after its retries."],
      ]);
    })
  );

  it.effect("answers a query whose first attempt missed its deadline", () =>
    Effect.gen(function* () {
      const query = scriptQuery(Effect.never, Effect.succeed("surahs"));

      expect(
        yield* runQuery(MutableList.make(), Duration.millis(10_500))
      ).toStrictEqual(Exit.succeed("surahs"));
      expect(query.runs()).toBe(2);
    })
  );

  it.effect("returns a function error at once", () =>
    Effect.gen(function* () {
      const failure = new HttpClient.HttpClientError({
        cause: new Error("Uncaught Error: Surah not found."),
      });
      const query = failure.pipe(Effect.fail, scriptQuery);
      const messages = MutableList.make<unknown>();

      expect(
        Option.getOrUndefined(Exit.findErrorOption(yield* runQuery(messages)))
      ).toBe(failure);
      expect(query.runs()).toBe(1);
      expect(MutableList.toArray(messages)).toEqual([]);
    })
  );

  it.effect("fails with the original error once retries run out", () =>
    Effect.gen(function* () {
      const failure = refused("ServiceUnavailable");
      const query = failure.pipe(Effect.fail, scriptQuery);
      const messages = MutableList.make<unknown>();

      expect(
        Option.getOrUndefined(Exit.findErrorOption(yield* runQuery(messages)))
      ).toBe(failure);
      expect(query.runs()).toBe(3);
      expect(MutableList.toArray(messages)).toEqual([
        ["A Convex query failed after its retries."],
      ]);
    })
  );

  it.effect("returns other failures at once without logging", () =>
    Effect.gen(function* () {
      const failure = refused("Unauthenticated");
      const query = failure.pipe(Effect.fail, scriptQuery);
      const messages = MutableList.make<unknown>();

      expect(
        Option.getOrUndefined(Exit.findErrorOption(yield* runQuery(messages)))
      ).toBe(failure);
      expect(query.runs()).toBe(1);
      expect(MutableList.toArray(messages)).toEqual([]);
    })
  );

  it.effect(
    "retries refusals and dropped connections, and no other failure",
    () =>
      Effect.gen(function* () {
        expect(
          yield* Effect.forEach(
            [
              refused("ExpiredInQueue"),
              refused("ServiceUnavailable"),
              dropped(),
              refused("InternalServerError"),
              new HttpClient.HttpClientError({
                cause: new Error("Bad request"),
              }),
              new HttpClient.HttpClientError({ cause: "closed" }),
              new Error(encodeJsonText({ code: "ExpiredInQueue" })),
              { _tag: "HttpClientError", cause: dropped().cause },
            ],
            runsBeforeFailure
          )
        ).toEqual([3, 3, 3, 1, 1, 1, 1, 1]);
      })
  );

  it.effect("passes mutations through without retrying", () =>
    Effect.gen(function* () {
      const failure = refused("ExpiredInQueue");
      mutationMock.mockReturnValueOnce(Effect.fail(failure));

      const exit = yield* Effect.flatMap(HttpClient.HttpClient, (client) =>
        client.mutation(onboarding.mutations.admit, {})
      ).pipe(Effect.provide(withQueryRetry(scripted)), Effect.exit);

      expect(exit).toStrictEqual(Exit.fail(failure));
      expect(mutationMock).toHaveBeenCalledTimes(1);
    })
  );
});

describe("deployment client", () => {
  it.effect("targets this deployment with or without authentication", () =>
    Effect.gen(function* () {
      const read = Effect.map(HttpClient.HttpClient, (client) => client.url);

      expect([
        yield* read.pipe(Effect.provide(httpLayer())),
        yield* read.pipe(Effect.provide(httpLayer({ auth: "session-token" }))),
      ]).toEqual([DEPLOYMENT_URL, DEPLOYMENT_URL]);
    })
  );
});
