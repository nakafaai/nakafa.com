import { Table } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { Schema } from "effect";

/**
 * A subject teacher of one class: a Person who teaches it. `periodId` is the
 * class's period, copied for indexing, so one Person's teaching of a period is
 * one indexed range.
 */
const classTeacherValidator = Schema.Struct({
  classId: Id("classes"),
  createdAt: Schema.Finite,
  periodId: Id("tenantPeriods"),
  personId: Id("tenantPeople"),
  tenantId: Id("tenants"),
});

/** The subject teachers of each class, read by class for the roster and by Person for the teaching of a period. */
export default Table.make(() => classTeacherValidator)
  .index("by_classId_and_personId", ["classId", "personId"])
  .index("by_personId_and_periodId", ["personId", "periodId"]);
