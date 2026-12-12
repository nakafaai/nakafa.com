import type { GenericId } from "@confect/core";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import editorClientsTable from "@repo/backend/confect/_generated/tables/editorClients";
import editorDocumentsTable from "@repo/backend/confect/_generated/tables/editorDocuments";
import editorSnapshotsTable from "@repo/backend/confect/_generated/tables/editorSnapshots";
import editorStepsTable from "@repo/backend/confect/_generated/tables/editorSteps";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import type { AccessDenied } from "@repo/backend/confect/access/errors";
import type { GrantScope } from "@repo/backend/confect/access/schema";
import type { Batch } from "@repo/backend/confect/editor/batch";
import { encodeBatch } from "@repo/backend/confect/editor/batch";
import { createDocument } from "@repo/backend/confect/editor/create";
import { storedDocument } from "@repo/backend/confect/editor/document";
import { STEP_KEEP_DELAY } from "@repo/backend/confect/editor/prune";
import type { Step } from "@repo/backend/confect/editor/step";
import {
  StepTextSchema,
  UncheckedStepSchema,
} from "@repo/backend/confect/editor/step";
import { nestBlockquotes, paragraphOf } from "@repo/backend/test/editor/nodes";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import { grantRole, slugOf, TENANCY_NOW } from "@repo/backend/test/tenancy";
import { encodeJsonText, JsonTextSchema } from "@repo/utilities/json";
import { Array as Arr, Duration, Effect, Schema } from "effect";

/**
 * Writes a step as its JSON text. The depth of the slice is checked on the typed
 * input before the encoder walks it, so a deep slice fails as a schema issue.
 */
export const encodeStep = Effect.fn("editor.step.encode")(function* (
  step: Step
) {
  yield* Schema.decodeEffect(UncheckedStepSchema)(step);
  return yield* Schema.encodeEffect(StepTextSchema)(step);
});

/** The school's address in every call of the editor tests. */
export const nf = slugOf("nf");

/** The fixture `tenancyFixture` seeds, which the editor tests extend. */
type Fixture = Effect.Success<typeof tenancyFixture>;

/** The access refusal of one reason, as a client decodes it. */
export const denied = (reason: AccessDenied["reason"]) => ({
  _tag: "AccessDenied",
  code: "ACCESS_DENIED",
  reason,
});

/** Past the step keep delay by one minute, so every step a snapshot covers is old enough to prune. */
export const LONG_AGO = STEP_KEEP_DELAY.pipe(
  Duration.sum(Duration.minutes(1)),
  Duration.toMillis
);

/** Reads a JSON text back into its value, so a test compares documents as values. */
export const jsonValue = Schema.decodeUnknownSync(JsonTextSchema);

/**
 * Creates a document of the school `nf`, as the exam paths do, and returns its ID: one
 * paragraph in the SMP unit unless the test names its content or its scope.
 */
export const newDocument = Effect.fn("test.editor.newDocument")(function* (
  fixture: Fixture,
  options: {
    readonly content?: string;
    readonly scope?: GrantScope;
  } = {}
) {
  return yield* fixture.run(
    Effect.gen(function* () {
      const text = yield* storedDocument(
        options.content ?? paragraphText("Soal")
      );
      return yield* createDocument({
        scope: options.scope ?? { kind: "unit", unitId: fixture.units.smp },
        tenantId: fixture.tenants.nf,
        text,
      });
    }).pipe(Effect.orDie)
  );
});

/** A document of one paragraph of one text, as the contract reads it, as JSON text. */
export const paragraphText = (text: string) =>
  encodeJsonText(paragraphOf(text));

/**
 * A replace step that inserts one text node at position 1, which is the start of the
 * first paragraph of a document of paragraphs. The step is well formed, and the fold
 * applies it, so the text lands in that paragraph.
 */
export const insertStep = (text: string): Step => ({
  from: 1,
  slice: { content: [{ text, type: "text" }] },
  stepType: "replace",
  to: 1,
});

/**
 * A replace step that inserts `count` blockquotes around a paragraph at the start of a
 * document of one paragraph. Its first step of 14 blockquotes takes the document to the depth
 * bound, and a step of 15 takes it one level past the bound.
 */
export const blockquotesAtStart = (count: number): Step => ({
  from: 0,
  slice: { content: [nestBlockquotes(count, { type: "paragraph" })] },
  stepType: "replace",
  to: 0,
});

/**
 * The JSON text of one batch of `count` steps made on `baseVersion`, each of
 * `text` characters. A test that needs a large batch passes a long text. The batch
 * id is derived from the arguments, so the same arguments make the same batch, and
 * a test that sends a batch again sends the same id.
 */
export const batchText = Effect.fn("test.editor.batchText")(function* (
  baseVersion: number,
  clientId: string,
  count: number,
  text = "x"
) {
  const batch: Batch = {
    baseVersion,
    batch: `${clientId}-${baseVersion}-${count}-${text.length}`,
    clientId,
    steps: Arr.makeBy(count, () => insertStep(text)),
  };
  return yield* encodeBatch(batch).pipe(Effect.orDie);
});

/**
 * Plants a stored step after the document's head, and moves the head to count it. A
 * stored step that a submit would refuse can only reach the log this way, so a test uses
 * it to prove the fold refuses such a step too (ADR 0028). The step is written by the
 * teacher's account and the client `crafted`.
 */
export const plantStep = Effect.fn("test.editor.plantStep")(function* (
  fixture: Effect.Success<typeof tenancyFixture>,
  documentId: GenericId.GenericId<"editorDocuments">,
  step: Step
) {
  yield* fixture.run(
    Effect.gen(function* () {
      const writer = yield* DatabaseWriter;
      const document = yield* documentRowOf(documentId);
      const version = document.head + 1;
      const text = yield* encodeStep(step).pipe(Effect.orDie);
      yield* writer
        .table(editorStepsTable)
        .insert({
          author: fixture.users.teacher.userId,
          clientId: "crafted",
          documentId,
          step: text,
          version,
        })
        .pipe(Effect.orDie);
      yield* writer
        .table(editorDocumentsTable)
        .patch(documentId, { head: version })
        .pipe(Effect.orDie);
    })
  );
});

/**
 * Plants `count` stored steps after a document's head, one plant per step. A submit refuses a
 * batch of more than `MAX_BATCH_STEPS` steps, and a backlog that one fold read does not hold, so
 * a test that needs a long log plants it.
 */
export const plantSteps = Effect.fn("test.editor.plantSteps")(function* (
  fixture: Effect.Success<typeof tenancyFixture>,
  documentId: GenericId.GenericId<"editorDocuments">,
  count: number
) {
  yield* Effect.forEach(
    Arr.makeBy(count, () => insertStep("x")),
    (step) => plantStep(fixture, documentId, step),
    { discard: true }
  );
});

/** The document row, read inside the fixture. */
export const documentRowOf = Effect.fn("test.editor.documentRowOf")(function* (
  documentId: GenericId.GenericId<"editorDocuments">
) {
  return yield* (yield* DatabaseReader)
    .table(editorDocumentsTable)
    .get(documentId)
    .pipe(Effect.orDie);
});

/** Every document row, for a test that expects none or one. */
export const documentRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(editorDocumentsTable).index("by_creation_time").take(100)
);

/** Every snapshot row, for a test that counts them. */
export const snapshotRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(editorSnapshotsTable).index("by_creation_time").take(100)
);

/** Every editor-session record, for a test that counts them. */
export const clientRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(editorClientsTable).index("by_creation_time").take(100)
);

/** Every step row, for a test that counts them. */
export const stepRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(editorStepsTable).index("by_creation_time").take(1000)
);

/**
 * Makes a Person of another school a teacher of that school, with an account of
 * its own, and returns the client that account signs in with.
 */
export const otherSchoolTeacher = Effect.fn("test.editor.otherSchoolTeacher")(
  function* (fixture: Fixture) {
    const account = yield* fixture.account(
      "editor-other-teacher",
      "editor-other-teacher@example.com"
    );
    const tenantId = fixture.tenants.other;
    yield* fixture.run(
      Effect.gen(function* () {
        const personId = yield* (yield* DatabaseWriter)
          .table(tenantPeopleTable)
          .insert({
            account: {
              claimedAt: TENANCY_NOW,
              method: "invite",
              state: "claimed",
              userId: account.userId,
            },
            kind: "member",
            name: "Other Teacher",
            status: "active",
            tenantId,
          });
        yield* grantRole(tenantId, personId, "teacher", { kind: "tenant" });
      })
    );
    return account.client;
  }
);
