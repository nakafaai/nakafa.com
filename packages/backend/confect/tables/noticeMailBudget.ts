import { Table } from "@confect/core";
import { Schema } from "effect";

/** The notice mails counted for one UTC day. */
const noticeMailBudgetValidator = Schema.Struct({
  day: Schema.String,
  sent: Schema.Int,
});

/** How many notice mails left today: one row, which a new day takes over. */
export default Table.make(() => noticeMailBudgetValidator);
