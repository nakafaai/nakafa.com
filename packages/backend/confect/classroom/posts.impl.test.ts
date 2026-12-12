import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classroomPostsTable from "@repo/backend/confect/_generated/tables/classroomPosts";
import { PIN_LIMIT } from "@repo/backend/confect/classroom/posts/schema";
import {
  denied,
  firstPage,
  forumClass,
  keyedFixture,
  nf,
  period,
} from "@repo/backend/test/classroom";
import { journal, TENANCY_NOW } from "@repo/backend/test/tenancy";
import { encodeJsonText } from "@repo/utilities/json";
import { Array as Arr, Effect } from "effect";

const { archive, edit, list, pin, pinned, publish, remove, restore } =
  refs.public.classroom.posts;

describe("classroom/posts", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
  });

  it.effect(
    "lets a subject teacher post sealed announcements that the class and its leaders read newest first, each a published change",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-1");
        const teacher = fixture.as("teacher");
        const first = yield* teacher.mutation(publish, {
          classId: forum.classId,
          clientKey: "first-post",
          email: false,
          poll: null,
          slug: nf,
          text: "Ulangan bab 2 hari Senin.",
        });
        vi.setSystemTime(TENANCY_NOW + 1000);
        const second = yield* teacher.mutation(publish, {
          classId: forum.classId,
          clientKey: "second-post",
          email: true,
          poll: null,
          slug: nf,
          text: "Bawa kalkulator.",
        });
        const retried = yield* teacher.mutation(publish, {
          classId: forum.classId,
          clientKey: "first-post",
          email: false,
          poll: null,
          slug: nf,
          text: "Ulangan bab 2 hari Senin.",
        });
        expect(retried).toEqual(first);
        expect(second).toMatchObject({ email: true, mine: true });
        const forStudent = yield* fixture
          .as("student")
          .query(list, { ...firstPage, classId: forum.classId, slug: nf });
        expect(Arr.map(forStudent.page, (post) => post.text)).toEqual([
          "Bawa kalkulator.",
          "Ulangan bab 2 hari Senin.",
        ]);
        expect(Arr.map(forStudent.page, (post) => post.mine)).toEqual([
          false,
          false,
        ]);
        const forAdmin = yield* fixture
          .as("admin")
          .query(list, { ...firstPage, classId: forum.classId, slug: nf });
        expect(forAdmin.page).toHaveLength(2);
        const stored = yield* fixture.run(
          Effect.flatMap(DatabaseReader, (reader) =>
            reader.table(classroomPostsTable).get(first.id)
          )
        );
        expect(encodeJsonText(stored.sealedText)).not.toContain("Ulangan");
        const entries = yield* fixture.run(journal);
        expect(
          Arr.filter(entries, (entry) =>
            encodeJsonText(entry).includes("announcement.posted")
          )
        ).toHaveLength(2);
      })
  );

  it.effect(
    "lets the author edit and remove an announcement, and refuses everyone else",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-2");
        const other = yield* forumClass(fixture, term.id, "X-3", false);
        const teacher = fixture.as("teacher");
        const posted = yield* teacher.mutation(publish, {
          classId: forum.classId,
          clientKey: "edited-post",
          email: false,
          poll: null,
          slug: nf,
          text: "Ulangan hari Senin.",
        });
        vi.setSystemTime(TENANCY_NOW + 5000);
        const edited = yield* teacher.mutation(edit, {
          classId: forum.classId,
          postId: posted.id,
          slug: nf,
          text: "Ulangan hari Selasa.",
        });
        expect(edited).toMatchObject({
          editedAt: TENANCY_NOW + 5000,
          text: "Ulangan hari Selasa.",
        });
        const refusals = yield* Effect.all([
          fixture
            .as("student")
            .mutation(publish, {
              classId: forum.classId,
              clientKey: "student-post",
              email: false,
              poll: null,
              slug: nf,
              text: "Bukan guru",
            })
            .pipe(Effect.flip),
          fixture
            .as("admin")
            .mutation(edit, {
              classId: forum.classId,
              postId: posted.id,
              slug: nf,
              text: "Admin",
            })
            .pipe(Effect.flip),
          teacher
            .mutation(edit, {
              classId: other.classId,
              postId: posted.id,
              slug: nf,
              text: "Kelas lain",
            })
            .pipe(Effect.flip),
        ]);
        expect(refusals).toMatchObject([
          denied("role"),
          denied("role"),
          denied("resource"),
        ]);
        const elsewhere = yield* teacher.mutation(publish, {
          classId: other.classId,
          clientKey: "edited-post",
          email: false,
          poll: null,
          slug: nf,
          text: "Kelas lain",
        });
        expect(elsewhere.id).not.toBe(posted.id);
        expect(
          yield* teacher.mutation(remove, {
            classId: forum.classId,
            postId: posted.id,
            slug: nf,
          })
        ).toBeNull();
        const gone = yield* teacher
          .mutation(remove, {
            classId: forum.classId,
            postId: posted.id,
            slug: nf,
          })
          .pipe(Effect.flip);
        expect(gone).toMatchObject(denied("resource"));
        const listed = yield* teacher.query(list, {
          ...firstPage,
          classId: forum.classId,
          slug: nf,
        });
        expect(listed.page).toEqual([]);
      })
  );

  it.effect(
    "pins an announcement of the class to the top of its home for every reader, and refuses a sixth",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-1");
        const teacher = fixture.as("teacher");
        const post = (index: number) =>
          teacher.mutation(publish, {
            classId: forum.classId,
            clientKey: `pinned-post-${index}`,
            email: false,
            poll: null,
            slug: nf,
            text: `Pengumuman ${index}`,
          });
        const scope = { classId: forum.classId, slug: nf };
        const posts = yield* Effect.forEach(Arr.range(1, PIN_LIMIT + 1), post);
        const first = Arr.getUnsafe(posts, 0);
        const last = Arr.getUnsafe(posts, PIN_LIMIT);
        expect(first.pinned).toBe(false);

        yield* Effect.forEach(
          Arr.take(posts, PIN_LIMIT),
          (found) =>
            teacher.mutation(pin, {
              ...scope,
              pinned: true,
              postId: found.id,
            }),
          { discard: true }
        );
        expect(
          yield* teacher
            .mutation(pin, { ...scope, pinned: true, postId: last.id })
            .pipe(Effect.flip)
        ).toMatchObject({ _tag: "PinLimit" });
        // Pinning one that stands changes nothing, so a full class still answers.
        expect(
          yield* teacher.mutation(pin, {
            ...scope,
            pinned: true,
            postId: first.id,
          })
        ).toBeNull();
        const read = yield* fixture.as("student").query(pinned, scope);
        expect(read).toHaveLength(PIN_LIMIT);
        expect(Arr.every(read, (found) => found.pinned)).toBe(true);

        yield* teacher.mutation(pin, {
          ...scope,
          pinned: false,
          postId: first.id,
        });
        const left = yield* teacher.query(pinned, scope);
        expect(Arr.map(left, (found) => found.id)).not.toContain(first.id);
      })
  );

  it.effect("refuses a student and an announcement of another class", () =>
    Effect.gen(function* () {
      const fixture = yield* keyedFixture;
      const term = yield* period(fixture, fixture.units.smp);
      const forum = yield* forumClass(fixture, term.id, "X-1");
      const other = yield* forumClass(fixture, term.id, "X-2", false);
      const teacher = fixture.as("teacher");
      const posted = yield* teacher.mutation(publish, {
        classId: forum.classId,
        clientKey: "pinned-refused",
        email: false,
        poll: null,
        slug: nf,
        text: "Pengumuman",
      });
      const args = { pinned: true, postId: posted.id, slug: nf };
      const refusals = yield* Effect.all([
        fixture
          .as("student")
          .mutation(pin, { ...args, classId: forum.classId })
          .pipe(Effect.flip),
        teacher
          .mutation(pin, { ...args, classId: other.classId })
          .pipe(Effect.flip),
      ]);
      expect(refusals).toMatchObject([denied("role"), denied("resource")]);
    })
  );

  it.effect(
    "archives an announcement out of the class home and its pins for its author, restores it, and keeps the archived ones from students",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-8");
        const teacher = fixture.as("teacher");
        const args = { classId: forum.classId, slug: nf };
        const post = yield* teacher.mutation(publish, {
          ...args,
          clientKey: "archived-post",
          email: false,
          poll: null,
          text: "Kelas besok dimulai pukul tujuh.",
        });
        yield* teacher.mutation(pin, {
          ...args,
          pinned: true,
          postId: post.id,
        });
        const texts = (archived: boolean) =>
          Effect.map(
            teacher.query(list, { ...args, ...firstPage, archived }),
            (listed) => Arr.map(listed.page, (row) => [row.text, row.archived])
          );

        expect(
          yield* teacher.mutation(archive, { ...args, postId: post.id })
        ).toBeNull();
        expect(yield* texts(false)).toEqual([]);
        expect(yield* texts(true)).toEqual([
          ["Kelas besok dimulai pukul tujuh.", true],
        ]);
        expect(yield* teacher.query(pinned, args)).toEqual([]);
        const refused = yield* fixture
          .as("student")
          .query(list, { ...args, ...firstPage, archived: true })
          .pipe(Effect.flip);
        expect(refused).toMatchObject(denied("role"));

        expect(
          yield* teacher.mutation(restore, { ...args, postId: post.id })
        ).toBeNull();
        expect(yield* texts(false)).toEqual([
          ["Kelas besok dimulai pukul tujuh.", false],
        ]);
      })
  );
});
