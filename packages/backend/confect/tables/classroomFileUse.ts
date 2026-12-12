import { Table } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { Schema } from "effect";

/** How many bytes the forum attachments and the class libraries of one school hold. */
const fileUseValidator = Schema.Struct({
  bytes: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  tenantId: Id("tenants"),
});

/** How many bytes each school's forum attachments and class libraries hold, one row a school. */
export default Table.make(() => fileUseValidator).index("by_tenantId", [
  "tenantId",
]);
