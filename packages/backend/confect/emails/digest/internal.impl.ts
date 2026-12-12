import type { GenericId } from "@confect/core";
import type { NoticeMailsDoc } from "@repo/backend/confect/_generated/docs";
import emailsInternal from "@repo/backend/confect/_generated/refs/emails.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  ActionRunner,
  DatabaseReader,
  DatabaseWriter,
  MutationCtx,
  MutationRunner,
} from "@repo/backend/confect/_generated/services";
import noticeMailsTable from "@repo/backend/confect/_generated/tables/noticeMails";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import {
  readMailBudget,
  spendMailBudget,
} from "@repo/backend/confect/emails/budget";
import { EMAIL_FROM, sendMail } from "@repo/backend/confect/emails/client";
import spec from "@repo/backend/confect/emails/digest/internal.spec";
import { resolveLegalLinks } from "@repo/backend/confect/emails/legal";
import type { Recipient } from "@repo/backend/confect/emails/unsubscribe/schema";
import {
  unsubscribePage,
  unsubscribePost,
} from "@repo/backend/confect/emails/unsubscribe/token";
import { isLoginAddress } from "@repo/backend/confect/identity/address";
import { ACCOUNT_LOCALE } from "@repo/backend/confect/notifications/copy";
import {
  isAccountMail,
  isSchoolMail,
  MAIL_RANKS,
} from "@repo/backend/confect/notifications/mail";
import { readSiteUrl } from "@repo/backend/confect/site/config";
import { schoolAddress } from "@repo/backend/confect/tenancy/address";
import { publicationLayer } from "@repo/backend/content/publication/confect";
import { readPageCatalog } from "@repo/backend/content/publication/page";
import type { DigestEmailInput } from "@repo/email/templates/digest/content";
import { SchoolChange } from "@repo/email/templates/digest/content";
import {
  Array as Arr,
  Clock,
  Effect,
  Layer,
  Number as Num,
  Option,
} from "effect";

/** The mails one sweep claims, so one run stays within what one action renders. */
const SWEEP_MAILS = 40;

/** The rows one rank shows a sweep: more than it claims, since the rows of one recipient share a mail. */
const RANK_PAGE = 200;

/** The rows one mail counts. More than that wait for the next mail. */
const RECIPIENT_PAGE = 50;

/** The signed Pages a mail links to. */
type Catalog = Effect.Success<ReturnType<typeof readPageCatalog>>;

/** Takes a recipient's due rows off the queue, and keeps the ones that still tell something. */
const leaveQueue = Effect.fn("emails.digest.leave")(function* (
  rows: readonly NoticeMailsDoc[],
  now: number
) {
  const writer = yield* DatabaseWriter;
  yield* Effect.forEach(
    rows,
    (row) => writer.table(noticeMailsTable).delete(row._id).pipe(Effect.orDie),
    { discard: true }
  );
  return Arr.filter(rows, (row) => row.expiresAt > now);
});

/**
 * What one mail says: what it counts, the inbox it opens, and its language with that language's legal links and the
 * recipient's unsubscribe page.
 */
const inputOf = Effect.fn("emails.digest.input")(function* (
  counts: DigestEmailInput["counts"],
  inboxUrl: string,
  locale: DigestEmailInput["locale"],
  recipient: typeof Recipient.Type,
  context: { readonly catalog: Catalog; readonly siteUrl: URL }
) {
  const links = yield* resolveLegalLinks(
    context.catalog,
    locale,
    context.siteUrl
  );
  return {
    counts,
    inboxUrl,
    locale,
    privacyPolicyUrl: links.privacyPolicyUrl,
    termsOfServiceUrl: links.termsOfServiceUrl,
    unsubscribeUrl: yield* unsubscribePage(recipient, locale),
  };
});

/**
 * One Person's mail: every row of theirs that is due leaves the queue, and what still tells something is counted by
 * kind. A recipient who left, has no real address, sits in an archived unit, or whose rows all expired gets none.
 */
const schoolMail = Effect.fn("emails.digest.school")(function* (
  personId: GenericId.GenericId<"tenantPeople">,
  now: number,
  catalog: Catalog,
  siteUrl: URL
) {
  const reader = yield* DatabaseReader;
  const rows = yield* reader
    .table(noticeMailsTable)
    .index("by_recipientPersonId_and_dueAt", (query) =>
      query.eq("recipientPersonId", personId).lte("dueAt", now)
    )
    .take(RECIPIENT_PAGE)
    .pipe(Effect.orDie);
  const live = Arr.filter(yield* leaveQueue(rows, now), isSchoolMail);
  const person = yield* reader
    .table(tenantPeopleTable)
    .get(personId)
    .pipe(Effect.orDie);
  if (
    !Arr.isReadonlyArrayNonEmpty(live) ||
    person.status !== "active" ||
    person.account.state !== "claimed"
  ) {
    return Option.none();
  }
  const user = yield* reader
    .table(usersTable)
    .get(person.account.userId)
    .pipe(Effect.orDie);
  if (isLoginAddress(user.email)) {
    return Option.none();
  }
  const first = Arr.headNonEmpty(live);
  const unit = yield* reader
    .table(tenantUnitsTable)
    .get(first.unitId)
    .pipe(Effect.orDie);
  if (unit.status !== "active") {
    return Option.none();
  }
  const tenant = yield* reader
    .table(tenantsTable)
    .get(first.tenantId)
    .pipe(Effect.orDie);
  const school = yield* schoolAddress(siteUrl, tenant.slug);
  const recipient: typeof Recipient.Type = {
    _tag: "Person",
    personId,
    tenantId: person.tenantId,
  };
  return Option.some({
    address: user.email,
    input: yield* inputOf(
      Arr.filter(
        Arr.map(SchoolChange.literals, (change) => ({
          change,
          count: Arr.filter(live, (row) => row.change === change).length,
        })),
        ({ count }) => count > 0
      ),
      new URL("/notifications", school).href,
      unit.contentLanguage,
      recipient,
      { catalog, siteUrl }
    ),
    key: `notice-mail/${personId}/${first._id}`,
    recipient,
  });
});

/**
 * One account's digest of the replies to its comments, which opens the Nakafa inbox in the language of an account. An
 * account that is gone, has no real address, or whose rows all expired gets none, and its rows still leave the queue.
 */
const accountMail = Effect.fn("emails.digest.account")(function* (
  userId: GenericId.GenericId<"users">,
  now: number,
  catalog: Catalog,
  siteUrl: URL
) {
  const reader = yield* DatabaseReader;
  const rows = yield* reader
    .table(noticeMailsTable)
    .index("by_recipientUserId_and_dueAt", (query) =>
      query.eq("recipientUserId", userId).lte("dueAt", now)
    )
    .take(RECIPIENT_PAGE)
    .pipe(Effect.orDie);
  const live = yield* leaveQueue(rows, now);
  const user = yield* reader.table(usersTable).get(userId).pipe(Effect.option);
  if (
    !Arr.isReadonlyArrayNonEmpty(live) ||
    Option.isNone(user) ||
    user.value.deletedAt !== undefined ||
    isLoginAddress(user.value.email)
  ) {
    return Option.none();
  }
  const recipient: typeof Recipient.Type = { _tag: "Account", userId };
  return Option.some({
    address: user.value.email,
    input: yield* inputOf(
      [{ change: "comment.replied", count: live.length }],
      new URL(`/${ACCOUNT_LOCALE}/notifications`, siteUrl).href,
      ACCOUNT_LOCALE,
      recipient,
      { catalog, siteUrl }
    ),
    key: `notice-mail/${userId}/${Arr.headNonEmpty(live)._id}`,
    recipient,
  });
});

/** The mail of one row's recipient: an account's digest, or a Person's school digest. */
const mailOf = Effect.fn("emails.digest.mail")(function* (
  row: NoticeMailsDoc,
  now: number,
  catalog: Catalog,
  siteUrl: URL
) {
  return isAccountMail(row)
    ? yield* accountMail(row.recipientUserId, now, catalog, siteUrl)
    : yield* schoolMail(row.recipientPersonId, now, catalog, siteUrl);
});

/** The one recipient of a row: a Person of a school, or an account. */
const recipientOf = (row: NoticeMailsDoc) =>
  isAccountMail(row) ? row.recipientUserId : row.recipientPersonId;

/**
 * Takes the mails that are due off the queue, the ones that cannot wait first, as far as the day's limit reaches, and
 * counts them against it. What the limit leaves waits for the next sweep and the next day, so a burst queues and its
 * rows share a mail when it leaves (ADR 0027). An expired row leaves with no mail.
 */
const claim = FunctionImpl.make(
  spec,
  "claim",
  Effect.fn("emails.digest.claim")(function* () {
    const reader = yield* DatabaseReader;
    const now = yield* Clock.currentTimeMillis;
    const budget = yield* readMailBudget(now);
    const room = Num.min(budget.left, SWEEP_MAILS);
    const waiting = yield* Effect.forEach(MAIL_RANKS, (rank) =>
      reader
        .table(noticeMailsTable)
        .index("by_rank_and_dueAt", (query) =>
          query.eq("rank", rank).lte("dueAt", now)
        )
        .take(RANK_PAGE)
        .pipe(Effect.orDie)
    );
    const recipients = Arr.take(
      Arr.dedupeWith(
        Arr.flatten(waiting),
        (self, that) => recipientOf(self) === recipientOf(that)
      ),
      room
    );
    if (!Arr.isReadonlyArrayNonEmpty(recipients)) {
      return [];
    }
    const siteUrl = yield* readSiteUrl();
    const catalog = yield* readPageCatalog().pipe(
      Effect.provide(publicationLayer)
    );
    const mails = Arr.getSomes(
      yield* Effect.forEach(recipients, (row) =>
        mailOf(row, now, catalog, siteUrl)
      )
    );
    yield* spendMailBudget(budget, mails.length);
    return mails;
  })
);

/** Hands rendered mails to the mail provider. The recipient and the first row are the idempotency key. */
const enqueue = FunctionImpl.make(
  spec,
  "enqueue",
  Effect.fn("emails.digest.enqueue")(function* ({ messages }) {
    const ctx = yield* MutationCtx;
    yield* Effect.forEach(
      messages,
      ({ address, key, recipient, ...message }) =>
        Effect.flatMap(unsubscribePost(recipient), (unsubscribe) =>
          sendMail(
            ctx,
            { ...message, from: EMAIL_FROM, idempotencyKey: key, to: address },
            unsubscribe
          )
        ).pipe(Effect.orDie),
      { discard: true }
    );
    return null;
  })
);

/**
 * Sends what is due: it claims the mails, renders each in the Node runtime, and hands them over. A mail is a notice and
 * the inbox holds it either way, so a failed render fails this action, which Convex does not repeat, and sends nothing.
 */
const send = FunctionImpl.make(
  spec,
  "send",
  Effect.fn("emails.digest.send")(function* () {
    const { runAction } = yield* ActionRunner;
    const { runMutation } = yield* MutationRunner;
    const mails = yield* runMutation(
      emailsInternal.digest.internal.claim,
      {}
    ).pipe(Effect.orDie);
    if (Arr.isReadonlyArrayEmpty(mails)) {
      return null;
    }
    const messages = yield* Effect.forEach(
      mails,
      ({ address, input, key, recipient }) =>
        runAction(emailsInternal.digest.delivery.render, input).pipe(
          Effect.map((message) => ({ ...message, address, key, recipient })),
          Effect.orDie
        ),
      { concurrency: 4 }
    );
    yield* runMutation(emailsInternal.digest.internal.enqueue, {
      messages,
    }).pipe(Effect.orDie);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(claim),
  Layer.provide(enqueue),
  Layer.provide(send),
  GroupImpl.finalize
);
