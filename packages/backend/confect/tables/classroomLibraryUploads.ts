import { Table } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { ClientKey } from "@repo/backend/confect/classroom/forum/message";
import { LibraryFileType } from "@repo/backend/confect/classroom/library/item";
import { Sealed } from "@repo/backend/confect/vault/schema";
import { Schema } from "effect";

/**
 * One library upload that reserved its bytes before any byte arrived: the school's limit and the bucket's were
 * charged, and its object key and its sealed title wait for the upload. The title is sealed under the row the item
 * will be, so registering copies it unchanged.
 */
const reservationValidator = Schema.Struct({
  authorId: Id("tenantPeople"),
  byteSize: Schema.Int.check(Schema.isGreaterThan(0)),
  classId: Id("classes"),
  clientKey: ClientKey,
  contentType: LibraryFileType,
  createdAt: Schema.Finite,
  folderId: Schema.optionalKey(Id("classroomFolders")),
  objectKey: Schema.String,
  sealedTitle: Sealed,
  tenantId: Id("tenants"),
});

/** The library uploads that reserved their bytes and have not been registered yet, found by their client key, oldest first for the daily sweep. */
export default Table.make(() => reservationValidator)
  .index("by_classId_and_clientKey", ["classId", "clientKey"])
  .index("by_createdAt", ["createdAt"]);
