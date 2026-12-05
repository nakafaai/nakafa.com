import { afterEach, describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, MutableHashMap, Option } from "effect";
import { KeyValueStore } from "effect/persistence";
import { keptStorage } from "@/components/player/storage";

/** A browser's local storage that keeps its values in a table, as a page's storage does. */
function memoryStorage() {
  const values = MutableHashMap.empty<string, string>();
  return {
    clear: () => MutableHashMap.clear(values),
    getItem: (key: string) =>
      values.pipe(MutableHashMap.get(key), Option.getOrNull),
    key: (index: number) =>
      values.pipe(
        MutableHashMap.keys,
        Arr.fromIterable,
        Arr.get(index),
        Option.getOrNull
      ),
    get length() {
      return MutableHashMap.size(values);
    },
    removeItem: (key: string) => {
      MutableHashMap.remove(values, key);
    },
    setItem: (key: string, value: string) => {
      MutableHashMap.set(values, key, value);
    },
  };
}

/** The error that a program fails with on the browser's storage, which the test reads. */
const failureOf = <A>(
  program: Effect.Effect<
    A,
    KeyValueStore.KeyValueStoreError,
    KeyValueStore.KeyValueStore
  >
) => program.pipe(Effect.provide(keptStorage), Effect.flip);

describe("keptStorage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.effect("keeps values in the browser's local storage across calls", () =>
    Effect.gen(function* () {
      vi.stubGlobal("localStorage", memoryStorage());
      const store = yield* KeyValueStore.KeyValueStore;
      yield* store.set("kept", "answer");
      const size = yield* store.size;
      const value = yield* store.get("kept");
      const missing = yield* store.get("absent");
      yield* store.remove("kept");
      const removed = yield* store.get("kept");
      yield* store.set("other", "text");
      const keys = yield* store.keys;
      yield* store.clear;
      const cleared = yield* store.keys;
      expect({ cleared, keys, missing, removed, size, value }).toEqual({
        cleared: [],
        keys: ["other"],
        missing: undefined,
        removed: undefined,
        size: 1,
        value: "answer",
      });
    }).pipe(Effect.provide(keptStorage))
  );

  it.effect("names the key of a read that the browser refuses", () =>
    Effect.gen(function* () {
      vi.stubGlobal("localStorage", {
        ...memoryStorage(),
        getItem: () => {
          throw new Error("quota");
        },
      });
      const error = yield* KeyValueStore.KeyValueStore.pipe(
        Effect.flatMap((store) => store.get("kept")),
        failureOf
      );
      expect(error).toMatchObject({
        _tag: "KeyValueStoreError",
        key: "kept",
        method: "get",
      });
    })
  );

  it.effect(
    "names the call that the browser refuses when it takes no key",
    () =>
      Effect.gen(function* () {
        vi.stubGlobal("localStorage", {
          ...memoryStorage(),
          clear: () => {
            throw new Error("denied");
          },
        });
        const error = yield* KeyValueStore.KeyValueStore.pipe(
          Effect.flatMap((store) => store.clear),
          failureOf
        );
        expect(error).toMatchObject({
          _tag: "KeyValueStoreError",
          method: "clear",
        });
        expect(error).not.toHaveProperty("key");
      })
  );

  it.effect("names the listing that the browser refuses", () =>
    Effect.gen(function* () {
      vi.stubGlobal("localStorage", {
        ...memoryStorage(),
        length: 1,
        key: () => {
          throw new Error("blocked");
        },
      });
      const error = yield* KeyValueStore.KeyValueStore.pipe(
        Effect.flatMap((store) => store.keys),
        failureOf
      );
      expect(error).toMatchObject({
        _tag: "KeyValueStoreError",
        method: "keys",
      });
    })
  );

  it.effect(
    "fails to open when the browser refuses its storage altogether",
    () =>
      Effect.gen(function* () {
        Object.defineProperty(globalThis, "localStorage", {
          configurable: true,
          get: () => {
            throw new Error("blocked");
          },
        });
        const error = yield* KeyValueStore.KeyValueStore.pipe(
          Effect.flatMap((store) => store.size),
          failureOf
        );
        expect(error).toMatchObject({
          _tag: "KeyValueStoreError",
          method: "open",
        });
        Reflect.deleteProperty(globalThis, "localStorage");
      })
  );
});
