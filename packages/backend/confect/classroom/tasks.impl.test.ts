import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classroomSubmissionsTable from "@repo/backend/confect/_generated/tables/classroomSubmissions";
import classroomTasksTable from "@repo/backend/confect/_generated/tables/classroomTasks";
import {
  denied,
  firstPage,
  forumClass,
  keyedFixture,
  nf,
  period,
} from "@repo/backend/test/classroom";
import { schoolViews } from "@repo/backend/test/inbox";
import {
  journal,
  scheduledJobs,
  TENANCY_NOW,
} from "@repo/backend/test/tenancy";
import { encodeJsonText } from "@repo/utilities/json";
import { Array as Arr, Effect } from "effect";

const tasks = refs.public.classroom.tasks;
const inbox = refs.public.notifications.inbox;

/** A day in milliseconds. */
const DAY = 86_400_000;

describe("classroom/tasks", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
  });

  it.effect(
    "publishes sealed tasks under the free address of their title, lists them by deadline, and tells the class",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-1");
        const teacher = fixture.as("teacher");
        const publish = (clientKey: string, title: string, deadline: number) =>
          teacher.mutation(tasks.publish, {
            examId: null,
            targets: null,
            classId: forum.classId,
            clientKey,
            deadline,
            category: null,
            latePolicy: "accept",
            points: 100,
            slug: nf,
            text: "Kerjakan soal 1 sampai 10.",
            title,
          });
        const first = yield* publish(
          "first-task",
          "Latihan Gerak Lurus",
          TENANCY_NOW + 2 * DAY
        );
        const second = yield* publish(
          "second-task",
          "Latihan Gerak Lurus",
          TENANCY_NOW + DAY
        );
        const symbols = yield* publish(
          "third-task",
          "!!!",
          TENANCY_NOW + 3 * DAY
        );
        expect(yield* publish("first-task", "Latihan Gerak Lurus", 0)).toEqual(
          first
        );
        expect([first.slug, second.slug, symbols.slug]).toEqual([
          "latihan-gerak-lurus",
          "latihan-gerak-lurus-2",
          "tugas",
        ]);
        const listed = yield* fixture.as("student").query(tasks.list, {
          ...firstPage,
          classId: forum.classId,
          slug: nf,
        });
        expect(Arr.map(listed.page, (task) => task.slug)).toEqual([
          "latihan-gerak-lurus-2",
          "latihan-gerak-lurus",
          "tugas",
        ]);
        expect(listed.page[0]).toMatchObject({
          handedIn: 0,
          mine: null,
          text: "Kerjakan soal 1 sampai 10.",
        });
        const stored = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader.table(classroomTasksTable).get(first.id)
          )
        );
        expect(encodeJsonText(stored.sealedText)).not.toContain("Kerjakan");
        const entries = yield* fixture.run(journal);
        expect(
          Arr.filter(entries, (entry) =>
            encodeJsonText(entry).includes("assignment.published")
          )
        ).toHaveLength(3);
        yield* fixture.finishScheduled();
        const rows = yield* fixture.as("student").query(inbox.list, firstPage);
        expect(
          Arr.map(
            Arr.filter(
              schoolViews(rows.page),
              (row) => row.changeType === "assignment.published"
            ),
            (row) => row.detail?.task
          )
        ).toEqual(["tugas", "latihan-gerak-lurus-2", "latihan-gerak-lurus"]);
      })
  );

  it.effect(
    "takes a student's work, again until the deadline, marks late work, refuses work for a closed task, and lets the teacher score it",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-2");
        const teacher = fixture.as("teacher");
        const student = fixture.as("student");
        yield* teacher.mutation(tasks.publish, {
          examId: null,
          targets: null,
          classId: forum.classId,
          clientKey: "open-task",
          deadline: TENANCY_NOW + DAY,
          category: null,
          latePolicy: "accept",
          points: 50,
          slug: nf,
          text: "Tulis ringkasan.",
          title: "Ringkasan",
        });
        yield* teacher.mutation(tasks.publish, {
          examId: null,
          targets: null,
          classId: forum.classId,
          clientKey: "closed-task",
          deadline: TENANCY_NOW + DAY,
          category: null,
          latePolicy: "close",
          points: 10,
          slug: nf,
          text: "Kumpulkan sebelum besok.",
          title: "Tertutup",
        });
        const handed = yield* student.mutation(tasks.submit, {
          classId: forum.classId,
          slug: nf,
          task: "ringkasan",
          text: "Ringkasan pertama.",
        });
        expect(handed).toMatchObject({
          handedIn: 1,
          mine: { late: false, text: "Ringkasan pertama." },
        });
        const standingSlugs = (
          standing: "handedIn" | "late" | "open" | "scored"
        ) =>
          student
            .query(tasks.list, {
              ...firstPage,
              classId: forum.classId,
              slug: nf,
              standing,
            })
            .pipe(
              Effect.map((found) => Arr.map(found.page, (task) => task.slug))
            );
        expect(yield* standingSlugs("handedIn")).toEqual(["ringkasan"]);
        expect(yield* standingSlugs("open")).toEqual(["tertutup"]);
        vi.setSystemTime(TENANCY_NOW + 2 * DAY);
        const again = yield* student.mutation(tasks.submit, {
          classId: forum.classId,
          slug: nf,
          task: "ringkasan",
          text: "Ringkasan kedua.",
        });
        expect(again).toMatchObject({
          handedIn: 1,
          mine: { late: true, text: "Ringkasan kedua." },
        });
        expect(yield* standingSlugs("late")).toEqual(["ringkasan"]);
        const closed = yield* student
          .mutation(tasks.submit, {
            classId: forum.classId,
            slug: nf,
            task: "tertutup",
            text: "Terlambat.",
          })
          .pipe(Effect.flip);
        expect(closed._tag).toBe("TaskClosed");
        const work = yield* teacher.query(tasks.submissions, {
          ...firstPage,
          classId: forum.classId,
          slug: nf,
          task: "ringkasan",
        });
        expect(work.page).toEqual([
          expect.objectContaining({
            late: true,
            person: { id: fixture.people.student.personId, name: "Student" },
            score: null,
            text: "Ringkasan kedua.",
          }),
        ]);
        const searched = (search: string) =>
          teacher.query(tasks.submissions, {
            ...firstPage,
            classId: forum.classId,
            search,
            slug: nf,
            task: "ringkasan",
          });
        expect((yield* searched("stu")).page).toEqual([
          expect.objectContaining({ text: "Ringkasan kedua." }),
        ]);
        expect((yield* searched("Teacher")).page).toEqual([]);
        const waiting = (task: string) =>
          teacher.query(tasks.missing, {
            ...firstPage,
            classId: forum.classId,
            slug: nf,
            task,
          });
        expect((yield* waiting("ringkasan")).page).toEqual([]);
        expect((yield* waiting("tertutup")).page).toEqual([
          { id: fixture.people.student.personId, name: "Student" },
        ]);
        const submissionId = Arr.getUnsafe(work.page, 0).id;
        const scored = yield* teacher.mutation(tasks.score, {
          classId: forum.classId,
          points: 45,
          slug: nf,
          submissionId,
        });
        expect(scored.score).toBe(45);
        expect(yield* standingSlugs("scored")).toEqual(["ringkasan"]);
        const tooMany = yield* teacher
          .mutation(tasks.score, {
            classId: forum.classId,
            points: 51,
            slug: nf,
            submissionId,
          })
          .pipe(Effect.flip);
        expect(tooMany._tag).toBe("ScoreOutOfRange");
        const mine = yield* student.query(tasks.get, {
          classId: forum.classId,
          slug: nf,
          task: "ringkasan",
        });
        expect(mine.mine).toMatchObject({
          late: true,
          score: 45,
          text: "Ringkasan kedua.",
        });
      })
  );

  it.effect(
    "refuses a student's publish, a teacher's work, and a task or work of another class",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-3");
        const other = yield* forumClass(fixture, term.id, "X-4", false);
        const teacher = fixture.as("teacher");
        yield* teacher.mutation(tasks.publish, {
          examId: null,
          targets: null,
          classId: other.classId,
          clientKey: "other-task",
          deadline: TENANCY_NOW + DAY,
          category: null,
          latePolicy: "accept",
          points: 10,
          slug: nf,
          text: "Kelas lain.",
          title: "Lain",
        });
        const refusals = yield* Effect.all([
          fixture
            .as("student")
            .mutation(tasks.publish, {
              examId: null,
              targets: null,
              classId: forum.classId,
              clientKey: "student-task",
              deadline: TENANCY_NOW + DAY,
              category: null,
              latePolicy: "accept",
              points: 10,
              slug: nf,
              text: "Bukan guru.",
              title: "Murid",
            })
            .pipe(Effect.flip),
          teacher
            .mutation(tasks.submit, {
              classId: other.classId,
              slug: nf,
              task: "lain",
              text: "Guru tidak mengumpulkan.",
            })
            .pipe(Effect.flip),
          teacher
            .query(tasks.get, {
              classId: forum.classId,
              slug: nf,
              task: "lain",
            })
            .pipe(Effect.flip),
        ]);
        expect(refusals).toMatchObject([
          denied("role"),
          denied("role"),
          denied("resource"),
        ]);
        // Work of one class is refused under another class the teacher also teaches.
        yield* teacher.mutation(tasks.publish, {
          examId: null,
          targets: null,
          classId: forum.classId,
          clientKey: "own-task",
          deadline: TENANCY_NOW + DAY,
          category: null,
          latePolicy: "accept",
          points: 10,
          slug: nf,
          text: "Kelas sendiri.",
          title: "Sendiri",
        });
        yield* fixture.as("student").mutation(tasks.submit, {
          classId: forum.classId,
          slug: nf,
          task: "sendiri",
          text: "Jawaban.",
        });
        const work = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader
              .table(classroomSubmissionsTable)
              .index("by_taskId_and_personId")
              .take(1)
          )
        );
        const foreign = yield* teacher
          .mutation(tasks.score, {
            classId: other.classId,
            points: 1,
            slug: nf,
            submissionId: Arr.getUnsafe(work, 0)._id,
          })
          .pipe(Effect.flip);
        expect(foreign).toMatchObject(denied("resource"));
      })
  );

  it.effect(
    "lets the school's Owner publish a task and delete it with its work and its pending notices, and refuses a student",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-5");
        const args = { classId: forum.classId, slug: nf };
        const owner = fixture.as("owner");
        const task = yield* owner.mutation(tasks.publish, {
          examId: null,
          ...args,
          category: null,
          clientKey: "owner-task",
          deadline: TENANCY_NOW + DAY,
          latePolicy: "accept",
          points: 10,
          targets: null,
          text: "Baca bab dua.",
          title: "Bacaan",
        });
        yield* fixture.as("student").mutation(tasks.submit, {
          ...args,
          task: task.slug,
          text: "Sudah dibaca.",
        });
        const refused = yield* fixture
          .as("student")
          .mutation(tasks.remove, { ...args, task: task.slug })
          .pipe(Effect.flip);
        expect(refused).toMatchObject(denied("role"));
        const stored = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader.table(classroomTasksTable).get(task.id)
          )
        );
        const notices = stored.jobs ?? [];
        expect(notices.length).toBeGreaterThan(0);
        expect(
          yield* owner.mutation(tasks.remove, { ...args, task: task.slug })
        ).toBeNull();
        const left = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            Effect.all([
              reader
                .table(classroomTasksTable)
                .index("by_classId_and_slug", (query) =>
                  query.eq("classId", forum.classId).eq("slug", task.slug)
                )
                .collect(),
              reader
                .table(classroomSubmissionsTable)
                .index("by_taskId_and_personId", (query) =>
                  query.eq("taskId", task.id)
                )
                .collect(),
            ])
          )
        );
        expect(left[0]).toEqual([]);
        expect(left[1]).toEqual([]);
        const jobs = yield* fixture.run(scheduledJobs);
        expect(
          Arr.map(
            Arr.filter(jobs, (job) => Arr.contains(notices, job._id)),
            (job) => job.state.kind
          )
        ).toEqual(Arr.map(notices, () => "canceled"));
        const missing = yield* owner
          .mutation(tasks.remove, { ...args, task: task.slug })
          .pipe(Effect.flip);
        expect(missing).toMatchObject(denied("resource"));
      })
  );
});
