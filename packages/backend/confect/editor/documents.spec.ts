import { FunctionSpec, GroupSpec } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import { AccessDenied } from "@repo/backend/confect/access/errors";
import { DocumentAccess } from "@repo/backend/confect/editor/access";
import { ClientIdSchema } from "@repo/backend/confect/editor/batch";
import { OpenedDocument } from "@repo/backend/confect/editor/view";
import RequireMember from "@repo/backend/confect/middleware/member.spec";
import Session from "@repo/backend/confect/middleware/session.spec";
import { TenantSlug } from "@repo/backend/confect/tenancy/slug";

/**
 * The collaborative documents of one school: a member opens a document they may
 * view. The exam paths create documents (`editor/create.ts`).
 */
export default GroupSpec.make()
  .middleware(Session)
  .middleware(RequireMember)
  .addFunction(
    FunctionSpec.publicQuery({
      name: "open",
      args: () => ({
        clientId: ClientIdSchema,
        documentId: Id("editorDocuments"),
        slug: TenantSlug,
      }),
      returns: () => OpenedDocument,
      error: () => AccessDenied,
    }).middleware(DocumentAccess, {
      action: "document.view",
      arg: "documentId",
    })
  );
