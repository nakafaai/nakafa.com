import { appLocaleValidator } from "@repo/backend/confect/contentRelease/spec";
import { Schema } from "effect";

export const tryoutMetadataArgsValidator = {
  appLocale: appLocaleValidator,
  kind: Schema.Literals([
    "country",
    "exam",
    "group",
    "track",
    "set",
    "section",
  ]),
  publicPath: Schema.String,
};
export const tryoutLocalizedPathArgsValidator = {
  currentAppLocale: appLocaleValidator,
  publicPath: Schema.String,
  targetAppLocale: appLocaleValidator,
};
const tryoutAlternateValidator = Schema.Struct({
  appLocale: appLocaleValidator,
  publicPath: Schema.String,
});
const tryoutSocialImageIdentityValidator = Schema.Struct({
  countryKey: Schema.String,
  examKey: Schema.String,
});
export const tryoutMetadataReturnValidator = Schema.Struct({
  route: Schema.Union([
    Schema.Null,
    Schema.Struct({
      alternates: tryoutAlternateValidator.pipe(Schema.Array, Schema.mutable),
      description: Schema.optionalKey(Schema.String),
      /** Whether a link lands on this route's own page; the breadcrumb names only pages. */
      page: Schema.Boolean,
      publicPath: Schema.String,
      socialImageIdentity: Schema.Union([
        Schema.Null,
        tryoutSocialImageIdentityValidator,
      ]),
      title: Schema.String,
    }),
  ]),
});
export const tryoutHubArgsValidator = Schema.Struct({
  appLocale: appLocaleValidator,
});
export const tryoutPageArgsValidator = Schema.Struct({
  ...tryoutHubArgsValidator.fields,
  publicPath: Schema.String,
});
