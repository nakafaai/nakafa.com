import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { readLessons } from "@repo/backend/confect/contents/sections/lessons";
import { pruneSections } from "@repo/backend/confect/contents/sections/prune";
import { readSurah } from "@repo/backend/confect/contents/sections/quran";
import spec from "@repo/backend/confect/contents/sections/rows.spec";
import { finishBuild } from "@repo/backend/confect/contents/sections/state";
import {
  knownSections,
  storeDocument,
} from "@repo/backend/confect/contents/sections/store";
import { Effect, Layer } from "effect";

const lessons = FunctionImpl.make(
  spec,
  "lessons",
  Effect.fn("contents.sections.rows.lessons")(function* (args) {
    return yield* readLessons(args);
  })
);
const surah = FunctionImpl.make(
  spec,
  "surah",
  Effect.fn("contents.sections.rows.surah")(function* (args) {
    return yield* readSurah(args);
  })
);
const stored = FunctionImpl.make(
  spec,
  "stored",
  Effect.fn("contents.sections.rows.stored")(function* (args) {
    return yield* knownSections(args);
  })
);
const save = FunctionImpl.make(
  spec,
  "save",
  Effect.fn("contents.sections.rows.save")(function* (args) {
    return yield* storeDocument(args);
  })
);
const prune = FunctionImpl.make(
  spec,
  "prune",
  Effect.fn("contents.sections.rows.prune")(function* (args) {
    return yield* pruneSections(args);
  })
);
const finish = FunctionImpl.make(
  spec,
  "finish",
  Effect.fn("contents.sections.rows.finish")(function* (args) {
    return yield* finishBuild(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(lessons),
  Layer.provide(surah),
  Layer.provide(stored),
  Layer.provide(save),
  Layer.provide(prune),
  Layer.provide(finish),
  GroupImpl.finalize
);
