import type { Ref } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import examsPublic from "@repo/backend/confect/_generated/refs/exams";
import { PRESENCE_INTERVAL } from "@repo/backend/confect/exams/presence";
import type { SavedView } from "@repo/backend/confect/exams/sittings/contract";
import { TenantSlug } from "@repo/backend/confect/tenancy/slug";
import type { Step, StudentScript } from "@repo/backend/scripts/load/plan";
import { Recorder, timed } from "@repo/backend/scripts/load/recorder";
import type { Wire } from "@repo/backend/scripts/load/wire";
import { send, watch } from "@repo/backend/scripts/load/wire";
import { randomUuid } from "@repo/utilities/uuid";
import type { Scope } from "effect";
import {
  Array as Arr,
  Clock,
  Deferred,
  Duration,
  Effect,
  Fiber,
  MutableHashMap,
  Option,
  Random,
  Schedule,
  Schema,
} from "effect";

const sittings = examsPublic.sittings;
const { beat, look } = examsPublic.screens;

/** A student whose entry the sitting refused, with the reason it gave. */
class EntryRefused extends Schema.TaggedError<
  EntryRefused,
  { readonly brand: unique symbol }
>()("EntryRefused", {
  reason: Schema.String,
}) {}

/** Where one student sits: the school, the room's sitting, and the room's token. */
export const Seating = Schema.Struct({
  sittingId: Id("examSittings"),
  slug: TenantSlug,
  token: Schema.String,
});

/** How many options each question of the load test's exam offers. */
const OPTIONS = 4;

/** The version of each question's answer that this student has seen last, by the question's ID. */
type Versions = MutableHashMap.MutableHashMap<string, number>;

/**
 * One student of a run: the script it follows, its seat, and `open`, which opens one
 * browser tab's connection for as long as its scope lasts. `start` is when the run began.
 */
interface StudentInput {
  readonly open: Effect.Effect<Wire, never, Recorder | Scope.Scope>;
  readonly script: StudentScript;
  readonly seating: typeof Seating.Type;
  readonly start: number;
}

/** Waits until the clock reads `at`, or not at all once it has passed. */
const sleepUntil = Effect.fn("load.student.sleep")(function* (at: number) {
  const now = yield* Clock.currentTimeMillis;
  yield* Effect.sleep(Duration.millis(Math.max(0, at - now)));
});

/** Keeps the newest version of each question that the server says the student saved. */
const keepSaved = (versions: Versions) => (saved: typeof SavedView.Type) => {
  for (const answer of saved.answers) {
    const savedVersion = MutableHashMap.get(versions, answer.question);
    const seen = Option.getOrElse(savedVersion, () => 0);
    MutableHashMap.set(
      versions,
      answer.question,
      Math.max(seen, answer.version)
    );
  }
};

/**
 * Keeps one open tab present in its room for the tab's scope, as the player's heartbeat does: a
 * beat at once and one each interval, under a session of its own. A real sitting sends more of
 * these than answers, and a beat that fails waits for the next one, as it does in the browser.
 * The heartbeat starts on this fiber's turn, so its first beat leaves before the tab goes on: a
 * tab whose scope closes at once, as a second tab's does after its one answer, still beat.
 */
const keepPresent = Effect.fn("load.student.present")(function* (
  wire: Wire,
  seat: Omit<Ref.Args<typeof beat>, "session">
) {
  const session = yield* randomUuid;
  yield* timed("mutation:beat", send(wire, beat, { ...seat, session })).pipe(
    Effect.result,
    Effect.repeat(Schedule.spaced(PRESENCE_INTERVAL)),
    // The first beat leaves before the tab does anything else, so a tab that closes at once was still present.
    Effect.forkScoped({ startImmediately: true })
  );
});

/**
 * Opens one tab of the player as a student's browser does: the connection, the student's view of
 * the sitting, the entry with the room's token from this device, the heartbeat, the paper, and
 * what the student saved, which stays live for the tab's scope so every saved answer comes back
 * through it.
 */
const openTab = Effect.fn("load.student.tab")(function* (
  input: StudentInput,
  deviceId: string,
  versions: Versions
) {
  const { sittingId, slug, token } = input.seating;
  const wire = yield* input.open;
  const view = yield* watch(
    wire,
    sittings.student,
    { sittingId, slug },
    () => undefined
  );
  yield* timed("query:student", Deferred.await(view));
  const entered = yield* timed(
    "mutation:enter",
    send(wire, sittings.enter, { deviceId, sittingId, slug, token })
  );
  if (entered.outcome === "refused") {
    return yield* new EntryRefused({ reason: entered.reason });
  }
  yield* keepPresent(wire, { attemptId: entered.attempt, deviceId, slug });
  const sheet = yield* watch(
    wire,
    sittings.paper,
    { deviceId, sittingId, slug },
    () => undefined
  );
  const paper = yield* timed("query:paper", Deferred.await(sheet));
  const state = yield* watch(
    wire,
    sittings.saved,
    { deviceId, sittingId, slug },
    keepSaved(versions)
  );
  yield* timed("query:saved", Deferred.await(state));
  return {
    attempt: entered.attempt,
    deviceId,
    questions: Arr.map(paper.questions, (question) => question.id),
    wire,
  };
});

/** One open tab of the player: its connection, its device, its attempt, and the paper's questions. */
type Tab = Effect.Success<ReturnType<typeof openTab>>;

/**
 * Saves one answer with its version, as the player sends it, and records the answer as
 * acknowledged once the server took it. A refusal is recorded with the answer's timing.
 */
const write = Effect.fn("load.student.write")(function* (
  input: StudentInput,
  tab: Tab,
  answer: Effect.Success<ReturnType<typeof choose>>
) {
  const recorder = yield* Recorder;
  const { sittingId, slug } = input.seating;
  const sent = yield* timed(
    "mutation:answer",
    send(tab.wire, sittings.answer, {
      deviceId: tab.deviceId,
      questionId: answer.question,
      response: answer.response,
      sittingId,
      slug,
      version: answer.version,
    })
  ).pipe(Effect.result);
  if (sent._tag === "Success") {
    yield* recorder.acknowledge({ attempt: tab.attempt, ...answer });
  }
});

/** Chooses an option for a question and numbers it one above the newest version this student has seen. */
const choose = Effect.fn("load.student.choose")(function* (
  versions: Versions,
  question: Id<"examQuestions">
) {
  const option = yield* Random.nextIntBetween(1, OPTIONS);
  // A question with nothing saved yet takes the first version.
  const savedVersion = MutableHashMap.get(versions, question);
  const seen = Option.getOrElse(savedVersion, () => 0);
  const version = seen + 1;
  MutableHashMap.set(versions, question, version);
  return { question, response: [`option-${option}`], version };
});

/**
 * Takes one step of the script on an open tab: the question's prompt and the proctor's view of
 * the student's screen move to it, and the student saves an answer. The prompt and the view
 * are recorded with their timings, and a failure of either does not stop the student.
 */
const takeStep = Effect.fn("load.student.step")(function* (
  input: StudentInput,
  tab: Tab,
  versions: Versions,
  step: Step
) {
  // The plan and the seeded exam hold the same number of questions, so every step names one.
  const question = yield* Effect.fromOption(
    Arr.get(tab.questions, step.question)
  ).pipe(Effect.orDie);
  const { sittingId, slug } = input.seating;
  yield* watch(
    tab.wire,
    sittings.prompt,
    { deviceId: tab.deviceId, questionId: question, sittingId, slug },
    () => undefined
  ).pipe(
    Effect.flatMap((shown) => timed("query:prompt", Deferred.await(shown))),
    Effect.scoped,
    Effect.result
  );
  yield* timed(
    "mutation:look",
    send(tab.wire, look, {
      attemptId: tab.attempt,
      deviceId: tab.deviceId,
      questionId: question,
      slug,
    })
  ).pipe(Effect.result);
  yield* write(input, tab, yield* choose(versions, question));
});

/**
 * The second tab of a student who opens one (K26): the tab enters from the same device, which
 * the player keeps in the browser, sends the second tab's integrity signal, and changes the
 * first answer of the paper, numbered from the paper it reads, as a second tab of the player
 * does. It closes once that answer is saved.
 */
const secondTab = Effect.fn("load.student.secondTab")(function* (
  input: StudentInput,
  deviceId: string,
  versions: Versions
) {
  const tab = yield* openTab(input, deviceId, versions);
  const { slug } = input.seating;
  yield* timed(
    "mutation:signal",
    send(tab.wire, sittings.signal, {
      attemptId: tab.attempt,
      deviceId,
      kind: "secondTab",
      slug,
    })
  ).pipe(Effect.result);
  const first = yield* Effect.fromOption(Arr.head(tab.questions)).pipe(
    Effect.orDie
  );
  yield* write(input, tab, yield* choose(versions, first));
}, Effect.scoped);

/** Takes the steps on an open tab, each at its time after the student's entry. */
const takeSteps = Effect.fn("load.student.steps")(function* (
  input: StudentInput,
  tab: Tab,
  versions: Versions,
  entry: { readonly at: number; readonly steps: readonly Step[] }
) {
  yield* Effect.forEach(
    entry.steps,
    (step) =>
      Effect.andThen(
        sleepUntil(entry.at + step.at),
        takeStep(input, tab, versions, step)
      ),
    { discard: true }
  );
});

/** Finishes the attempt from an open tab, as the student's Finish button does. */
const finishOn = Effect.fn("load.student.finish")(function* (
  input: StudentInput,
  tab: Tab
) {
  const { sittingId, slug } = input.seating;
  yield* timed(
    "mutation:finish",
    send(tab.wire, sittings.finish, { deviceId: tab.deviceId, sittingId, slug })
  ).pipe(Effect.result);
});

/**
 * Runs one student through a sitting (K26). The student enters at the script's time and takes
 * every step on one tab, with a second tab beside it halfway when the script opens one. A
 * student with a cut loses the connection after the cut's step: the answers chosen while it
 * is away wait in the browser with their versions, and once it is back a new tab enters from
 * the same device and sends them in order, which the run records as the resync. The student
 * finishes the attempt after the last step.
 */
export const runStudent = Effect.fn("load.student")(function* (
  input: StudentInput
) {
  const { cut, enterAt, secondTab: opensSecond, steps } = input.script;
  const versions: Versions = MutableHashMap.empty();
  const deviceId = yield* randomUuid;
  yield* sleepUntil(input.start + enterAt);
  const entered = yield* Clock.currentTimeMillis;
  const online = cut === null ? steps : Arr.take(steps, cut.afterStep + 1);
  const questions = yield* Effect.scoped(
    Effect.gen(function* () {
      const tab = yield* openTab(input, deviceId, versions);
      const halfway = Option.match(
        Arr.get(steps, Math.floor(steps.length / 2)),
        { onNone: () => 0, onSome: (step) => step.at }
      );
      const second = yield* Effect.forkScoped(
        opensSecond
          ? Effect.andThen(
              sleepUntil(entered + halfway),
              secondTab(input, deviceId, versions)
            ).pipe(Effect.result)
          : Effect.void
      );
      yield* takeSteps(input, tab, versions, { at: entered, steps: online });
      if (cut === null) {
        // The second tab closes once its answer is saved, before the student finishes.
        yield* Fiber.join(second);
        yield* finishOn(input, tab);
      }
      return tab.questions;
    })
  );
  if (cut === null) {
    return;
  }
  const back = (yield* Clock.currentTimeMillis) + cut.lasts;
  const after = Arr.drop(steps, cut.afterStep + 1);
  const away = Arr.takeWhile(after, (step) => entered + step.at < back);
  // While the connection is away the student keeps answering, and the browser keeps each answer.
  const kept = yield* Effect.forEach(away, (step) =>
    Effect.andThen(
      sleepUntil(entered + step.at),
      Effect.fromOption(Arr.get(questions, step.question)).pipe(
        Effect.orDie,
        Effect.flatMap((question) => choose(versions, question))
      )
    )
  );
  yield* sleepUntil(back);
  yield* Effect.scoped(
    Effect.gen(function* () {
      // The resync runs from the reconnection to the last kept answer the server took.
      const tab = yield* timed(
        "sync:reconnect",
        Effect.tap(openTab(input, deviceId, versions), (reopened) =>
          Effect.forEach(kept, (answer) => write(input, reopened, answer), {
            discard: true,
          })
        )
      );
      yield* takeSteps(input, tab, versions, {
        at: entered,
        steps: Arr.drop(after, away.length),
      });
      yield* finishOn(input, tab);
    })
  );
});
