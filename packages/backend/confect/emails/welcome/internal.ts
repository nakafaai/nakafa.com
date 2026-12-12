import type { Docs } from "@repo/backend/confect/_generated/docs";
import {
  DatabaseReader,
  DatabaseWriter,
  MutationCtx as MutationCtxService,
} from "@repo/backend/confect/_generated/services";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import welcomeEmailIntentsTable from "@repo/backend/confect/_generated/tables/welcomeEmailIntents";
import { EMAIL_FROM, sendMail } from "@repo/backend/confect/emails/client";
import { unsubscribePost } from "@repo/backend/confect/emails/unsubscribe/token";
import { toWelcomeIntentError } from "@repo/backend/confect/emails/welcome/impl";
import { Effect, flow } from "effect";

type WelcomeIntent = Docs["welcomeEmailIntents"];
export const enqueueRenderedWelcomeProgram = Effect.fn(
  "emails.welcome.enqueueRendered"
)(
  function* (
    intentId: WelcomeIntent["_id"],
    message: {
      readonly html: string;
      readonly subject: string;
      readonly text: string;
    }
  ) {
    const ctx = yield* MutationCtxService;
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const intent = yield* database
      .table(welcomeEmailIntentsTable)
      .get(intentId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (intent?.phase !== "scheduled") {
      return null;
    }
    const user = yield* database
      .table(usersTable)
      .get(intent.userId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (!user || user.deletedAt !== undefined) {
      yield* writer.table(welcomeEmailIntentsTable).delete(intent._id);
      return null;
    }
    const componentEmailId = yield* sendMail(
      ctx,
      {
        ...message,
        from: EMAIL_FROM,
        idempotencyKey: `welcome-email/${intent._id}`,
        to: user.email,
      },
      yield* unsubscribePost({ _tag: "Account", userId: intent.userId })
    ).pipe(Effect.mapError(toWelcomeIntentError));
    yield* writer
      .table(welcomeEmailIntentsTable)
      .replace(intent._id, {
        componentEmailId,
        phase: "enqueued",
        userId: intent.userId,
        workflowId: intent.workflowId,
      })
      .pipe(Effect.orDie);
    return null;
  },
  Effect.catchDefect(flow(toWelcomeIntentError, Effect.fail))
);
