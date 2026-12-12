import emailsInternal from "@repo/backend/confect/_generated/refs/emails.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  ActionRunner,
  DatabaseReader,
  MutationCtx,
  MutationRunner,
  QueryRunner,
} from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import classroomPostsTable from "@repo/backend/confect/_generated/tables/classroomPosts";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import { EMAIL_FROM, sendMail } from "@repo/backend/confect/emails/client";
import { resolveLegalLinks } from "@repo/backend/confect/emails/legal";
import spec from "@repo/backend/confect/emails/notice/internal.spec";
import {
  unsubscribePage,
  unsubscribePost,
} from "@repo/backend/confect/emails/unsubscribe/token";
import { isLoginAddress } from "@repo/backend/confect/identity/address";
import { switchedOff } from "@repo/backend/confect/notifications/switched";
import { readSiteUrl } from "@repo/backend/confect/site/config";
import { schoolAddress } from "@repo/backend/confect/tenancy/address";
import { publicationLayer } from "@repo/backend/content/publication/confect";
import { readPageCatalog } from "@repo/backend/content/publication/page";
import { Array as Arr, Effect, Layer, Option } from "effect";

/**
 * What the notice of one announcement says to each recipient who holds an account
 * with a real address and keeps this kind's email on: the class's address on the
 * school's host, in the language of the class's unit, and the recipient's own
 * unsubscribe page. A removed announcement says nothing, so nothing is sent.
 */
const readInput = FunctionImpl.make(
  spec,
  "readInput",
  Effect.fn("emails.notice.readInput")(function* ({ postId, recipients }) {
    const reader = yield* DatabaseReader;
    const post = yield* reader
      .table(classroomPostsTable)
      .get(postId)
      .pipe(Effect.option);
    if (Option.isNone(post)) {
      return null;
    }
    const klass = yield* reader
      .table(classesTable)
      .get(post.value.classId)
      .pipe(Effect.orDie);
    const tenant = yield* reader
      .table(tenantsTable)
      .get(klass.tenantId)
      .pipe(Effect.orDie);
    const unit = yield* reader
      .table(tenantUnitsTable)
      .get(klass.unitId)
      .pipe(Effect.orDie);
    const siteUrl = yield* readSiteUrl();
    const links = yield* resolveLegalLinks(
      yield* readPageCatalog().pipe(Effect.provide(publicationLayer)),
      unit.contentLanguage,
      siteUrl
    );
    const school = yield* schoolAddress(siteUrl, tenant.slug);
    const input = {
      classUrl: new URL(`/classes/${klass.slug}`, school).href,
      locale: unit.contentLanguage,
      privacyPolicyUrl: links.privacyPolicyUrl,
      termsOfServiceUrl: links.termsOfServiceUrl,
    };
    const addresses = yield* Effect.forEach(recipients, (personId) =>
      Effect.gen(function* () {
        const person = yield* reader.table(tenantPeopleTable).get(personId);
        if (
          person.account.state !== "claimed" ||
          Option.isSome(
            yield* switchedOff(personId, "classAnnouncement", "email")
          )
        ) {
          return Option.none();
        }
        const user = yield* reader.table(usersTable).get(person.account.userId);
        if (isLoginAddress(user.email)) {
          return Option.none();
        }
        const unsubscribeUrl = yield* unsubscribePage(
          { _tag: "Person", personId, tenantId: tenant._id },
          unit.contentLanguage
        );
        return Option.some({
          email: user.email,
          input: { ...input, unsubscribeUrl },
          personId,
        });
      }).pipe(Effect.orDie)
    );
    return { addresses: Arr.getSomes(addresses), tenantId: tenant._id };
  })
);

/**
 * Hands the rendered notices to the mail provider, one message to each address,
 * with its recipient's one-click unsubscribe.
 * The announcement and the recipient are the idempotency key, so a repeated run
 * sends each recipient one message.
 */
const enqueue = FunctionImpl.make(
  spec,
  "enqueue",
  Effect.fn("emails.notice.enqueue")(function* ({
    messages,
    postId,
    tenantId,
  }) {
    const ctx = yield* MutationCtx;
    yield* Effect.forEach(
      messages,
      ({ email, personId, ...message }) =>
        Effect.flatMap(
          unsubscribePost({ _tag: "Person", personId, tenantId }),
          (unsubscribe) =>
            sendMail(
              ctx,
              {
                ...message,
                from: EMAIL_FROM,
                idempotencyKey: `notice-email/${postId}/${personId}`,
                to: email,
              },
              unsubscribe
            )
        ).pipe(Effect.orDie),
      { discard: true }
    );
    return null;
  })
);

/**
 * Sends the notice of one announcement to one batch of its recipients: it reads
 * what to say, renders each recipient's in one Node action, and hands them over. Email is a
 * notice and the inbox holds the announcement either way, so a failed render
 * fails this action, which Convex does not repeat, and sends nothing.
 */
const send = FunctionImpl.make(
  spec,
  "send",
  Effect.fn("emails.notice.send")(function* ({ postId, recipients }) {
    const { runQuery } = yield* QueryRunner;
    const { runAction } = yield* ActionRunner;
    const { runMutation } = yield* MutationRunner;
    const found = yield* runQuery(emailsInternal.notice.internal.readInput, {
      postId,
      recipients,
    }).pipe(Effect.orDie);
    if (found === null || Arr.isReadonlyArrayEmpty(found.addresses)) {
      return null;
    }
    const rendered = yield* runAction(emailsInternal.notice.delivery.render, {
      inputs: Arr.map(found.addresses, ({ input }) => input),
    }).pipe(Effect.orDie);
    yield* runMutation(emailsInternal.notice.internal.enqueue, {
      messages: Arr.zipWith(
        found.addresses,
        rendered,
        ({ email, personId }, message) => ({ ...message, email, personId })
      ),
      postId,
      tenantId: found.tenantId,
    }).pipe(Effect.orDie);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(readInput),
  Layer.provide(enqueue),
  Layer.provide(send),
  GroupImpl.finalize
);
