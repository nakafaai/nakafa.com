import { Table } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { SchoolChange } from "@repo/email/templates/digest/content";
import { Schema } from "effect";

/** What every waiting mail holds: when it is due, when it no longer tells anything, and its rank in the queue. */
const mailFields = {
  dueAt: Schema.Finite,
  expiresAt: Schema.Finite,
  rank: Schema.Int,
};

/**
 * One mail that waits: its recipient, the unit whose language and clock it follows, what it tells, when it is due, when
 * it no longer tells anything, and its rank, so a mail about an exam leaves ahead of a digest when the day's limit is
 * tight, or the digest of a reply, which goes to the account because a comment belongs to no school. It holds IDs and
 * codes only, because an email names no one (ADR 0027).
 */
const noticeMailValidator = Schema.Union([
  Schema.Struct({
    ...mailFields,
    change: SchoolChange,
    recipientPersonId: Id("tenantPeople"),
    tenantId: Id("tenants"),
    unitId: Id("tenantUnits"),
  }),
  Schema.Struct({
    ...mailFields,
    change: Schema.Literal("comment.replied"),
    recipientUserId: Id("users"),
  }),
]);

/** The mail of each notice waiting for its time and the day's limit, read by rank, and all of one recipient's at once. */
export default Table.make(() => noticeMailValidator)
  .index("by_rank_and_dueAt", ["rank", "dueAt"])
  .index("by_recipientPersonId_and_dueAt", ["recipientPersonId", "dueAt"])
  .index("by_recipientUserId_and_dueAt", ["recipientUserId", "dueAt"]);
