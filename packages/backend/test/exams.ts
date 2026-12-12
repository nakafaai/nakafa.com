import type { GenericId } from "@confect/core";
import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import examQuestionsTable from "@repo/backend/confect/_generated/tables/examQuestions";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import type { makeBucket } from "@repo/backend/test/bucket";
import { uploadReserved } from "@repo/backend/test/bucket";
import { nf } from "@repo/backend/test/editor";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import { Array as Arr, Effect } from "effect";

/** Every exam row, for a test that expects none or one. */
export const examRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(examsTable).index("by_creation_time").take(100)
);

/** Every question row, for a test that counts them. A full exam holds 200. */
export const questionRows = Effect.flatMap(DatabaseReader, (reader) =>
  reader.table(examQuestionsTable).index("by_creation_time").take(300)
);

/** The fixture the exam tests seed. */
type ExamFixture = Effect.Success<typeof tenancyFixture>;

const { create, open } = refs.public.exams.exams;
const { register, reserve } = refs.public.exams.assets;

/** A PNG file of twelve bytes: the eight a PNG starts with, which the server reads as an image, and four more. */
export const PNG = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
]);

/**
 * Reserves one file of an exam as the teacher and uploads `bytes` to it as the browser does, answering the file's
 * ID. `byteSize` is the size reserved, which a test of the server's own check may set apart from the bytes sent.
 */
export const examFile = (
  bucket: ReturnType<typeof makeBucket>,
  fixture: ExamFixture,
  examId: GenericId.GenericId<"exams">,
  bytes: Uint8Array,
  kind: "audio" | "image" = "image",
  byteSize = bytes.byteLength
) =>
  uploadReserved(
    bucket,
    fixture.as("teacher").mutation(reserve, {
      byteSize,
      contentType: kind === "image" ? "image/png" : "audio/mpeg",
      examId,
      kind,
      slug: nf,
    }),
    bytes
  );

/** An image of an exam, 40 by 30 pixels, uploaded and registered by the teacher. */
export const examImage = Effect.fn("test.exams.image")(function* (
  bucket: ReturnType<typeof makeBucket>,
  fixture: ExamFixture,
  examId: GenericId.GenericId<"exams">
) {
  const fileId = yield* examFile(bucket, fixture, examId, PNG);
  return yield* fixture
    .as("teacher")
    .action(register, { examId, fileId, height: 30, slug: nf, width: 40 });
});

/** The accounts that write an exam in the tests: the teacher, or the school's Admin. */
export type ExamAuthor = "admin" | "teacher";

/** An exam in the SMP unit, written by one account and opened by it: its ID, and its questions in order. */
export const examBy = Effect.fn("test.exams.examBy")(function* (
  fixture: ExamFixture,
  author: ExamAuthor,
  title: string
) {
  const writer = fixture.as(author);
  const made = yield* writer.mutation(create, {
    scope: { kind: "unit", unitId: fixture.units.smp },
    slug: nf,
    title,
  });
  return yield* writer.query(open, { examId: made.id, slug: nf });
});

/** A teacher's exam in the unit the teacher teaches, opened: its ID, and its questions in order. */
export const teacherExam = Effect.fn("test.exams.teacherExam")(function* (
  fixture: ExamFixture,
  title: string
) {
  return yield* examBy(fixture, "teacher", title);
});

/** Archives one unit of the school, which locks the edits of the exams and documents in it. */
export const archiveUnit = Effect.fn("test.exams.archiveUnit")(function* (
  unitId: GenericId.GenericId<"tenantUnits">
) {
  yield* (yield* DatabaseWriter)
    .table(tenantUnitsTable)
    .patch(unitId, { status: "archived" })
    .pipe(Effect.orDie);
});

/**
 * Seeds an exam up to `count` questions. Each extra question is a row of its own that
 * shares the first question's prompt, so the test starts from a full exam without one
 * mutation per question. Only the count matters to the limit under test.
 */
export const fillExam = Effect.fn("test.exams.fill")(function* (
  examId: GenericId.GenericId<"exams">,
  questionId: GenericId.GenericId<"examQuestions">,
  count: number
) {
  const reader = yield* DatabaseReader;
  const writer = yield* DatabaseWriter;
  const first = yield* reader
    .table(examQuestionsTable)
    .get(questionId)
    .pipe(Effect.orDie);
  const extra = yield* Effect.forEach(
    Arr.makeBy(count - 1, () => first),
    (row) =>
      writer
        .table(examQuestionsTable)
        .insert({
          answers: row.answers,
          examId,
          explanation: row.explanation,
          key: row.key,
          points: row.points,
          prompt: row.prompt,
          revision: 0,
          rubric: row.rubric,
          template: row.template,
          tenantId: row.tenantId,
          updatedAt: row.updatedAt,
        })
        .pipe(Effect.orDie)
  );
  yield* writer
    .table(examsTable)
    .patch(examId, { questions: [questionId, ...extra] })
    .pipe(Effect.orDie);
});
