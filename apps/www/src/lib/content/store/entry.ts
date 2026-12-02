import "@tanstack/react-start/server-only";

import { sha256Hex } from "@repo/utilities/digest";
import { encodeJsonText } from "@repo/utilities/json";
import { Cause, Clock, Duration, Effect, Option, Schema } from "effect";
import { readBuildEntry, writeBuildEntry } from "@/lib/content/store/build";
import { makeMemoryStore } from "@/lib/content/store/memory";

/** The digest of a key failed, or a value could not be encoded, so the store cannot answer. */
class ContentStoreUnavailableError extends Schema.TaggedError<
  ContentStoreUnavailableError,
  { readonly brand: unique symbol }
>()("ContentStoreUnavailableError", {
  cause: Schema.Unknown,
}) {}

/** The most bytes one entry may take as JSON, so one value never fills the isolate's store. */
const MAX_ENTRY_BYTES = 2_000_000;

/** A write that the store refuses by its limit, so it is never kept. */
class ContentStoreLimitError extends Schema.TaggedError<
  ContentStoreLimitError,
  { readonly brand: unique symbol }
>()("ContentStoreLimitError", {
  limit: Schema.Literals(["entry-bytes"]),
}) {}

/**
 * Version of every stored answer. The deploy's read store is keyed by the
 * release alone (`deploy.yml`), so an answer stays as long as its release does,
 * across code and dependency changes. Bump the version whenever what a query
 * answers for the same release changes without failing to decode: a backend
 * change to a query's result, or a stored schema change that an entry of the old
 * shape would still decode. The bump reads each release once more. An answer
 * whose shape changed needs no bump, because an entry that does not decode is a
 * miss. The store holds only what Convex answered, never a value that code
 * derives from an answer, so a change in a derivation needs no bump: it takes
 * effect with the deploy. The version is a constant and never the build id: the
 * build id changes with every deploy, and the store exists to survive deploys.
 */
const CONTENT_STORE_VERSION = "1";

/**
 * The store of this isolate. Every key reaches it already digested, so the
 * store never compares keys that a request path could shape.
 */
const runtimeCache = makeMemoryStore();

/** Digests one key into the opaque text that the store keeps it under. */
const makeStoreKey = Effect.fn("www.content.store.key")(
  function* (parts: readonly string[]) {
    return yield* sha256Hex(encodeJsonText([CONTENT_STORE_VERSION, ...parts]));
  },
  Effect.catchDefect((cause) => new ContentStoreUnavailableError({ cause }))
);

/**
 * Wraps one value in a JSON codec derived from its schema. The wrapper keeps a
 * stored `null` apart from a miss.
 */
function makeEntryCodec<A, I>(schema: Schema.Codec<A, I, never, never>) {
  return Schema.toCodecJson(Schema.Struct({ value: schema }));
}

/** Reports a value that the store skips because it is over the entry limit. */
const warnLimit = (error: ContentStoreLimitError) =>
  Effect.logWarning(
    "The content store skipped a value over its entry limit.",
    error.limit
  );

/** Reports a store failure that the caller survives by going to the source. */
const warnUnavailable = (error: ContentStoreUnavailableError) =>
  Effect.logWarning(
    "The content store is unavailable.",
    Cause.fail(error.cause)
  );

/** Shared UTF-8 encoder for entry byte-budget checks. */
const UTF8_ENCODER = new TextEncoder();

/** The UTF-8 length of a text. */
function byteLength(text: string) {
  return UTF8_ENCODER.encode(text).byteLength;
}

/** Encodes one entry to JSON text once and refuses values over the entry limit. */
const encodeWithinLimit = Effect.fn("www.content.store.limit")(function* (
  entry: unknown
) {
  const text = encodeJsonText(entry);
  if (byteLength(text) > MAX_ENTRY_BYTES) {
    return yield* new ContentStoreLimitError({ limit: "entry-bytes" });
  }
  return text;
});

/**
 * Reads one stored value. A missing or expired entry and an entry that does not
 * decode are all a miss, so the caller loads the value again. A `lasting` entry
 * belongs to one release, which never changes, so while a deploy builds, the
 * deploy's read store answers what this isolate does not hold.
 */
export const readStoreEntry = Effect.fn("www.content.store.readEntry")(
  function* <A, I>(input: {
    readonly lasting?: boolean;
    readonly parts: readonly string[];
    readonly schema: Schema.Codec<A, I, never, never>;
  }) {
    const key = yield* makeStoreKey(input.parts).pipe(
      Effect.asSome,
      Effect.catchTag("ContentStoreUnavailableError", (error) =>
        warnUnavailable(error).pipe(Effect.as(Option.none<string>()))
      )
    );
    if (Option.isNone(key)) {
      return Option.none<A>();
    }
    const now = yield* Clock.currentTimeMillis;
    const kept = runtimeCache.get(key.value, now);
    const stored =
      Option.isNone(kept) && input.lasting
        ? yield* readBuildEntry(key.value)
        : kept;
    return Option.flatMap(stored, (value) =>
      Schema.decodeUnknownOption(makeEntryCodec(input.schema))(value)
    ).pipe(Option.map(({ value }) => value));
  }
);

/**
 * Keeps one value under its tags for its lifetime. A write that fails, or one
 * that the limit refuses, leaves the value uncached and never fails the caller,
 * which already holds the value.
 */
export const writeStoreEntry = Effect.fn("www.content.store.writeEntry")(
  function* <A, I>(input: {
    readonly lasting?: boolean;
    readonly parts: readonly string[];
    readonly schema: Schema.Codec<A, I, never, never>;
    readonly tags: readonly string[];
    readonly ttl: Duration.Input;
    readonly value: A;
  }) {
    const write = Effect.gen(function* () {
      const key = yield* makeStoreKey(input.parts);
      const entry = yield* Schema.encodeEffect(makeEntryCodec(input.schema))({
        value: input.value,
      }).pipe(
        Effect.mapError((cause) => new ContentStoreUnavailableError({ cause }))
      );
      const text = yield* encodeWithinLimit(entry);
      const now = yield* Clock.currentTimeMillis;
      runtimeCache.set(key, entry, {
        expiresAt: now + Duration.toMillis(input.ttl),
        now,
        tags: input.tags,
      });
      if (input.lasting) {
        yield* writeBuildEntry(key, text);
      }
    });
    yield* write.pipe(
      Effect.catchTags({
        ContentStoreLimitError: warnLimit,
        ContentStoreUnavailableError: warnUnavailable,
      })
    );
  }
);

/**
 * Drops every entry of this isolate that carries one tag. The other isolates
 * drop theirs when each entry's lifetime ends, so a lifetime bounds how long any
 * isolate can keep a value that a tag was meant to drop.
 */
export const expireStoreTag = Effect.fn("www.content.store.expireTag")(
  (tag: string) => Effect.sync(() => runtimeCache.expireTag(tag))
);
