import refs from "@repo/backend/confect/_generated/refs";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import loginCardsTable from "@repo/backend/confect/_generated/tables/loginCards";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import type { tenancyFixture } from "@repo/backend/test/tenancy";
import { slugOf } from "@repo/backend/test/tenancy";
import { Effect } from "effect";

/** The moment the card tests start from. Fake timers hold the clock here. */
export const CARD_NOW = Date.UTC(2026, 9, 14, 9, 0, 0);
/** A printed code: two groups of five characters of the Crockford alphabet. */
export const CODE_PATTERN = /^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/u;
/** A device the sign-in page keeps, as a UUID. */
export const DEVICE = "0f8fad5b-d9cb-4691-a165-8c45a5d2a1e1";
/** A device the sign-in page keeps, as a UUID, numbered so that each one differs. */
export const deviceAt = (index: number) =>
  `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
/** A placeholder address: a random UUID key at the reserved `.invalid` domain. */
export const PLACEHOLDER_ADDRESS =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}@login\.nakafa\.invalid$/u;
export const PASSWORD = "correct horse battery";
/** A code no card holds, with the dash the page sends. */
export const UNKNOWN_CODE = "ABCDE-FGHJK";
/** The school login name that the fixture's card is issued with, and that a student types. */
export const LOGIN_NAME = "guru.baru";
export const { issue, redeem, reissue } = refs.public.identity.cards;
export const nf = slugOf("nf");
export const other = slugOf("other");

type CardFixture = Effect.Success<typeof tenancyFixture>;

/** Issues the first card of the fixture's unclaimed Person, as its school's Admin. */
export const issueFirst = (fixture: CardFixture, loginName = LOGIN_NAME) =>
  fixture.as("admin").mutation(issue, {
    loginName,
    personId: fixture.invited,
    slug: nf,
  });

/**
 * Redeems one code on a school's host, from one device, as a visitor who has no account. The
 * student types the login name of the card, which is `LOGIN_NAME` unless a test says another.
 */
export const redeemOn = (
  fixture: CardFixture,
  code: string,
  password = PASSWORD,
  deviceId = DEVICE,
  slug = nf,
  loginName = LOGIN_NAME
) =>
  fixture.anonymous.mutation(redeem, {
    code,
    deviceId,
    loginName,
    password,
    slug,
  });

/** The Person of the fixture's unclaimed invitee, as stored. */
export const inviteePerson = (fixture: CardFixture) =>
  fixture.run(
    Effect.flatMap(DatabaseReader, (reader) =>
      reader.table(tenantPeopleTable).get(fixture.invited).pipe(Effect.orDie)
    )
  );

/**
 * Binds the fixture's unclaimed invitee to a stranger's account by an invite,
 * the way an accepted invite does after the card was printed.
 */
export const claimInviteeByInvite = (fixture: CardFixture) =>
  fixture.run(
    Effect.flatMap(DatabaseWriter, (writer) =>
      writer.table(tenantPeopleTable).patch(fixture.invited, {
        account: {
          claimedAt: CARD_NOW,
          method: "invite",
          state: "claimed",
          userId: fixture.users.stranger.userId,
        },
      })
    )
  );

/** The app user with a global username, if one exists. */
export const userNamed = (fixture: CardFixture, username: string) =>
  fixture.run(
    Effect.flatMap(DatabaseReader, (reader) =>
      reader
        .table(usersTable)
        .index("by_username", (query) => query.eq("username", username))
        .first()
        .pipe(Effect.orDie)
    )
  );

/** The card row of one Person, if one exists. */
export const cardRowOf = (
  fixture: CardFixture,
  personId: CardFixture["invited"]
) =>
  fixture.run(
    Effect.flatMap(DatabaseReader, (reader) =>
      reader
        .table(loginCardsTable)
        .index("by_personId", (query) => query.eq("personId", personId))
        .first()
        .pipe(Effect.orDie)
    )
  );

/**
 * Whether the invitee's school login signs in with `password` on its school's
 * host, through the sign-in a student uses, so a test reads the stored password
 * by its one use.
 */
export const storedPasswordIs = (fixture: CardFixture, password: string) =>
  fixture.anonymous
    .mutation(refs.public.auth.school.signIn, {
      loginName: LOGIN_NAME,
      password,
      slug: nf,
    })
    .pipe(Effect.map((answer) => answer.status === "complete"));
