import { Table } from "@confect/core";
import { Schema } from "effect";

/** How many bytes the whole bucket holds and has reserved for uploads under way. */
const bucketUseValidator = Schema.Struct({
  bytes: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
});

/** How many bytes the whole R2 bucket holds and has reserved, in one row. */
export default Table.make(() => bucketUseValidator);
