import { Table } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { Schema } from "effect";

/** Who starred what in which class. */
const starFields = { classId: Id("classes"), personId: Id("tenantPeople") };

/** One item or folder that one Person starred in a class library, so it shows in their Starred view. */
const starValidator = Schema.Union([
  Schema.Struct({
    ...starFields,
    itemId: Id("classroomLibrary"),
    kind: Schema.Literal("item"),
  }),
  Schema.Struct({
    ...starFields,
    folderId: Id("classroomFolders"),
    kind: Schema.Literal("folder"),
  }),
]);

/** The items and folders each Person starred in each class library. */
export default Table.make(() => starValidator)
  .index("by_classId_and_personId", ["classId", "personId"])
  .index("by_folderId", ["folderId"])
  .index("by_itemId", ["itemId"]);
