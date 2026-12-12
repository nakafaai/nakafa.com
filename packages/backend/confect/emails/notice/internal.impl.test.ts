import { beforeEach, describe, expect, it } from "@effect/vitest";
import refs from "@repo/backend/confect/_generated/refs";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import noticePreferencesTable from "@repo/backend/confect/_generated/tables/noticePreferences";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { resend } from "@repo/backend/confect/emails/client";
import { loginAddress } from "@repo/backend/confect/identity/address";
import {
  forumClass,
  keyedFixture,
  nf,
  period,
} from "@repo/backend/test/classroom";
import { signedPages } from "@repo/backend/test/mail";
import { MASCOT } from "@repo/backend/test/mascot";
import { TENANCY_NOW } from "@repo/backend/test/tenancy";
import { Array as Arr, Effect } from "effect";

/** The unsubscribe page a recipient's notice links, in the class's language. */
const UNSUBSCRIBE_PAGE = /^http:\/\/localhost:3000\/id\/unsubscribe\?token=/u;

/** The one-click address a recipient's notice names in its header. */
const UNSUBSCRIBE_HEADER =
  /^<https:\/\/example\.convex\.site\/email\/unsubscribe\?token=/u;

const posts = refs.public.classroom.posts;
const notice = refs.internal.emails.notice.internal;

/**
 * Two Persons the notice cannot email: one who holds no account yet, and one whose account is a
 * school login with a placeholder address.
 */
const unreachable = (fixture: Effect.Success<typeof keyedFixture>) =>
  fixture.run(
    Effect.gen(function* () {
      const writer = yield* DatabaseWriter;
      const userId = yield* writer.table(usersTable).insert({
        credits: 0,
        creditsResetAt: 0,
        email: loginAddress("raka"),
        mascot: MASCOT,
        name: "Raka",
        plan: "free",
      });
      const carded = yield* writer.table(tenantPeopleTable).insert({
        account: {
          claimedAt: TENANCY_NOW,
          method: "invite",
          state: "claimed",
          userId,
        },
        kind: "member",
        name: "Raka",
        status: "active",
        tenantId: fixture.tenants.nf,
      });
      const unclaimed = yield* writer.table(tenantPeopleTable).insert({
        account: { state: "unclaimed" },
        kind: "member",
        name: "Sari",
        status: "active",
        tenantId: fixture.tenants.nf,
      });
      return [carded, unclaimed];
    })
  );

describe("emails/notice/internal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TENANCY_NOW);
  });

  it.effect(
    "emails each member of the class a link to the class when the teacher chose email, and nothing for a removed announcement",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        yield* fixture.run(signedPages);
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-1");
        const posted = yield* fixture.as("teacher").mutation(posts.publish, {
          classId: forum.classId,
          clientKey: "emailed-post",
          email: true,
          poll: null,
          slug: nf,
          text: "Besok libur.",
        });
        const input = yield* fixture.internal.query(notice.readInput, {
          postId: posted.id,
          recipients: [
            fixture.people.student.personId,
            fixture.people.teacher.personId,
            ...(yield* unreachable(fixture)),
          ],
        });
        expect(input?.addresses).toHaveLength(2);
        // Each recipient's notice carries their own unsubscribe page, in the class's language.
        for (const address of input?.addresses ?? []) {
          expect(address.input).toMatchObject({
            classUrl: "http://nf.localhost:3000/classes/fisika-x-1",
            locale: "id",
            unsubscribeUrl: expect.stringMatching(UNSUBSCRIBE_PAGE),
          });
        }
        const send = vi.spyOn(resend, "sendEmail");
        yield* fixture.internal.mutation(notice.enqueue, {
          messages: Arr.map(input?.addresses ?? [], ({ email, personId }) => ({
            email,
            html: "<p>Buka kelas</p>",
            personId,
            subject: "Pengumuman baru di kelasmu",
            text: "Buka kelas",
          })),
          postId: posted.id,
          tenantId: fixture.tenants.nf,
        });
        expect(send).toHaveBeenCalledTimes(2);
        expect(send.mock.calls[0]?.[1]).toMatchObject({
          headers: [
            {
              name: "List-Unsubscribe",
              value: expect.stringMatching(UNSUBSCRIBE_HEADER),
            },
            {
              name: "List-Unsubscribe-Post",
              value: "List-Unsubscribe=One-Click",
            },
          ],
        });
        yield* fixture.as("teacher").mutation(posts.remove, {
          classId: forum.classId,
          postId: posted.id,
          slug: nf,
        });
        expect(
          yield* fixture.internal.query(notice.readInput, {
            postId: posted.id,
            recipients: [fixture.people.student.personId],
          })
        ).toBeNull();
        yield* fixture.internal.action(notice.send, {
          postId: posted.id,
          recipients: [fixture.people.student.personId],
        });
        expect(send).toHaveBeenCalledTimes(2);

        // A new emailed announcement reaches the student through the fan-out and the send.
        yield* fixture.as("teacher").mutation(posts.publish, {
          classId: forum.classId,
          clientKey: "fanned-post",
          email: true,
          poll: null,
          slug: nf,
          text: "Lusa ulangan.",
        });
        yield* fixture.finishScheduled();
        expect(send).toHaveBeenCalledTimes(3);
        expect(send.mock.calls[2]?.[1]).toMatchObject({
          subject: "Pengumuman baru di kelasmu",
        });
      })
  );

  it.effect(
    "sends no announcement to a member who switched this kind's email off",
    () =>
      Effect.gen(function* () {
        const fixture = yield* keyedFixture;
        yield* fixture.run(signedPages);
        const term = yield* period(fixture, fixture.units.smp);
        const forum = yield* forumClass(fixture, term.id, "X-1");
        const posted = yield* fixture.as("teacher").mutation(posts.publish, {
          classId: forum.classId,
          clientKey: "switched-post",
          email: true,
          poll: null,
          slug: nf,
          text: "Besok libur.",
        });
        yield* fixture.run(
          Effect.flatMap(DatabaseWriter, (writer) =>
            writer.table(noticePreferencesTable).insert({
              channel: "email",
              kind: "classAnnouncement",
              personId: fixture.people.student.personId,
              tenantId: fixture.tenants.nf,
            })
          )
        );
        const input = yield* fixture.internal.query(notice.readInput, {
          postId: posted.id,
          recipients: [fixture.people.student.personId],
        });
        expect(input?.addresses).toEqual([]);
      })
  );
});
