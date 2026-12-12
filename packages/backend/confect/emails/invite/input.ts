import type { GenericId } from "@confect/core";
import type { ActiveAppLocaleCode } from "@nakafa/aksara-contracts/locale";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import tenantInvitesTable from "@repo/backend/confect/_generated/tables/tenantInvites";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import { resolveLegalLinks } from "@repo/backend/confect/emails/legal";
import { unsubscribePage } from "@repo/backend/confect/emails/unsubscribe/token";
import { readSiteUrl } from "@repo/backend/confect/site/config";
import { schoolAddress } from "@repo/backend/confect/tenancy/address";
import { publicationLayer } from "@repo/backend/content/publication/confect";
import { readPageCatalog } from "@repo/backend/content/publication/page";
import { Effect } from "effect";

/**
 * What an invitation says: the organisation that invited, the address of its own
 * host where the invited address signs in, the legal links of the email's
 * language from the signed Pages, and the address's unsubscribe page. It names no person. An invite that was revoked
 * or has expired reads as nothing, so nothing is sent. The send step checks the
 * term again, because the workflow runs after this read.
 */
export const readInviteInput = Effect.fn("emails.invite.readInput")(function* (
  inviteId: GenericId.GenericId<"tenantInvites">,
  locale: ActiveAppLocaleCode
) {
  const reader = yield* DatabaseReader;
  const invite = yield* reader
    .table(tenantInvitesTable)
    .get(inviteId)
    .pipe(Effect.orDie);
  if (invite.state.status === "revoked" || invite.state.status === "expired") {
    return null;
  }
  const tenant = yield* reader
    .table(tenantsTable)
    .get(invite.tenantId)
    .pipe(Effect.orDie);
  const siteUrl = yield* readSiteUrl();
  const links = yield* resolveLegalLinks(
    yield* readPageCatalog().pipe(Effect.provide(publicationLayer)),
    locale,
    siteUrl
  );
  return {
    locale,
    organisation: tenant.name,
    privacyPolicyUrl: links.privacyPolicyUrl,
    signInUrl: yield* schoolAddress(siteUrl, tenant.slug),
    termsOfServiceUrl: links.termsOfServiceUrl,
    unsubscribeUrl: yield* unsubscribePage(
      { _tag: "Address", address: invite.channel.email },
      locale
    ),
  };
});
