import type { GenericId } from "@confect/core";
import type { NotificationsDoc } from "@repo/backend/confect/_generated/docs";
import notificationsInternal from "@repo/backend/confect/_generated/refs/notifications.server";
import {
  DatabaseReader,
  DatabaseWriter,
  Scheduler,
} from "@repo/backend/confect/_generated/services";
import notificationsTable from "@repo/backend/confect/_generated/tables/notifications";
import { Array as Arr, Duration, Effect } from "effect";

/**
 * Inbox rows one read-all page reads, and marks, inside one transaction. It is
 * half of the 100 entries that one page of a list may hold (ADR 0016).
 */
const READ_PAGE_SIZE = 50;

/** Marks the rows of one page that existed when the read was asked for. */
const markPage = Effect.fn("notifications.read.page")(function* (
  rows: readonly NotificationsDoc[],
  readAt: number
) {
  const writer = yield* DatabaseWriter;
  yield* Effect.forEach(
    Arr.filter(
      rows,
      (row) => row.readAt === undefined && row.createdAt < readAt
    ),
    (row) =>
      writer
        .table(notificationsTable)
        .patch(row._id, { readAt })
        .pipe(Effect.orDie),
    { discard: true }
  );
});

/**
 * Marks the unread rows of one Person on one page, with the moment of the read,
 * and schedules a run for the rest when rows follow. A read row keeps its first
 * moment, so a repeated page writes nothing new. A row created at or after the
 * moment of the request, such as an invitation written after it or a resend, stays
 * unread: the request marks only the rows that existed when it was made. A read-all
 * request marks no rows itself: every page, the first included, is a scheduled run.
 */
export const markPersonRead = Effect.fn("notifications.read.person")(function* (
  personId: GenericId.GenericId<"tenantPeople">,
  cursor: string | null,
  readAt: number
) {
  const page = yield* (yield* DatabaseReader)
    .table(notificationsTable)
    .index("by_recipientPersonId_and_createdAt", (query) =>
      query.eq("recipientPersonId", personId)
    )
    .paginate({ cursor, numItems: READ_PAGE_SIZE })
    .pipe(Effect.orDie);
  yield* markPage(page.page, readAt);
  if (!page.isDone) {
    yield* (yield* Scheduler).runAfter(
      Duration.zero,
      notificationsInternal.read.run,
      { cursor: page.continueCursor, personId, readAt }
    );
  }
});

/** Marks one page of the rows addressed to an account itself, as `markPersonRead` does a Person's. */
export const markAccountRead = Effect.fn("notifications.read.account")(
  function* (
    userId: GenericId.GenericId<"users">,
    cursor: string | null,
    readAt: number
  ) {
    const page = yield* (yield* DatabaseReader)
      .table(notificationsTable)
      .index("by_recipientUserId_and_createdAt", (query) =>
        query.eq("recipientUserId", userId)
      )
      .paginate({ cursor, numItems: READ_PAGE_SIZE })
      .pipe(Effect.orDie);
    yield* markPage(page.page, readAt);
    if (!page.isDone) {
      yield* (yield* Scheduler).runAfter(
        Duration.zero,
        notificationsInternal.read.runAccount,
        { cursor: page.continueCursor, readAt, userId }
      );
    }
  }
);
