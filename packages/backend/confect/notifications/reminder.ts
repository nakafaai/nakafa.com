import type { GenericId } from "@confect/core";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import notificationsTable from "@repo/backend/confect/_generated/tables/notifications";
import tryoutAttemptsTable from "@repo/backend/confect/_generated/tables/tryoutAttempts";
import { scheduleAccountPush } from "@repo/backend/confect/notifications/schedule";
import type { ReminderRow } from "@repo/backend/confect/notifications/schema";
import { reminderView } from "@repo/backend/confect/notifications/schema";
import { Effect, Option } from "effect";

/**
 * Writes the inbox row of a try-out reminder, an hour before the learner's attempt ends, and schedules its push when
 * `push` says quiet hours let it leave now. Its email leaves on its own, six hours before the end (`tryouts/reminders`).
 */
export const noticeReminder = Effect.fn("notifications.reminder.write")(
  function* (
    attemptId: GenericId.GenericId<"tryoutAttempts">,
    recipientUserId: GenericId.GenericId<"users">,
    createdAt: number,
    push: boolean
  ) {
    const notificationId = yield* (yield* DatabaseWriter)
      .table(notificationsTable)
      .insert({
        attemptId,
        changeType: "tryout.reminder",
        createdAt,
        recipientUserId,
      })
      .pipe(Effect.orDie);
    if (push) {
      yield* scheduleAccountPush(
        "tryoutReminder",
        notificationId,
        recipientUserId
      );
    }
  }
);

/** One reminder's row as the wire shows it, with the set its attempt names, or none once the attempt is gone. */
export const reminderNotice = Effect.fn("notifications.reminder.view")(
  function* (row: ReminderRow) {
    const attempt = yield* (yield* DatabaseReader)
      .table(tryoutAttemptsTable)
      .get(row.attemptId)
      .pipe(Effect.option);
    return reminderView(
      row,
      attempt.pipe(
        Option.map((found) => ({
          locale: found.appLocale,
          publicPath: found.setPublicPath,
        })),
        Option.getOrNull
      )
    );
  }
);
