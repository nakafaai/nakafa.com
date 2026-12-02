import { postHogProxyKeys } from "@repo/analytics/keys";
import { agentTrustKeys, convexSiteServerKeys } from "@repo/backend/keys";
import { CONTENT_LICENSE_URL } from "@repo/seo/license";
import {
  createLoopbackConnectSources,
  createSecurityHeaders,
} from "@repo/site";
import { AGENT_DISCOVERY_HEADERS } from "@repo/site/discovery";
import { Array as Arr, Option, Result, Schema } from "effect";
import { AD_POLICY_SOURCES } from "#www/src/lib/ads/account";
import { adScriptKeys } from "#www/src/lib/ads/keys";
import { GOOGLE_ANALYTICS_POLICY_SOURCES } from "#www/src/lib/analytics/google";

const WwwHeaderSchema = Schema.Struct({
  key: Schema.String,
  value: Schema.String,
});

/** One response header as a name and its value. */
export type WwwHeader = typeof WwwHeaderSchema.Type;

const WwwHeaderOriginsSchema = Schema.Struct({
  /** The Convex deployment that the browser calls, or none when unset. */
  convexUrl: Schema.UndefinedOr(Schema.String),
  /** The Convex site, which serves the HTTP actions that the page and the server call. */
  convexSiteUrl: Schema.String,
  /** The first-party PostHog proxy host that analytics sends events to. */
  posthogProxyHost: Schema.String,
  /** The address of Google's ad script, or of the acceptance runtime's stand-in for it. */
  adScriptUrl: Schema.String,
});

/** The origins that the page headers name. */
type WwwHeaderOrigins = typeof WwwHeaderOriginsSchema.Type;

/** The longest line that the static assets accept in a `_headers` file. */
const MAX_HEADERS_LINE_LENGTH = 2000;

/** A `_headers` line that the static assets would refuse, so the file is never written. */
export class WwwHeaderLineTooLong extends Schema.TaggedError<
  WwwHeaderLineTooLong,
  { readonly brand: unique symbol }
>()("WwwHeaderLineTooLong", { prefix: Schema.String }) {}

/**
 * Builds the headers of every www answer: the security policy, the agent
 * discovery links and the TDM reservation, which reserves model training on
 * every page under the content license. A loopback Convex deployment joins the
 * policy only while it runs on this machine, the PostHog proxy host is the
 * one analytics origin, and the ad script's Google origins join the policy that
 * every page shares, since a lesson's frames load after a client navigation too.
 * A loopback analytics host is the local stand-in that also serves the bucket,
 * so its origin may draw pictures too, and a loopback ad script is the
 * acceptance runtime's stand-in for Google's, so its origin may run it.
 */
export function createWwwHeaders(origins: WwwHeaderOrigins): WwwHeader[] {
  const convexOrigins = Arr.flatMap(
    [origins.convexUrl, origins.convexSiteUrl],
    (value) =>
      value === undefined || !URL.canParse(value)
        ? []
        : createLoopbackConnectSources(new URL(value))
  );
  // On this machine the bucket's stand-in answers on the analytics host, so the pictures its presigned
  // addresses draw need that loopback origin too. A deployed analytics host is never loopback.
  const standIn = createLoopbackConnectSources(
    new URL(origins.posthogProxyHost)
  );
  return [
    ...createSecurityHeaders({
      additionalConnectSources: [
        ...convexOrigins,
        new URL(origins.posthogProxyHost).origin,
        ...AD_POLICY_SOURCES.connect,
        ...GOOGLE_ANALYTICS_POLICY_SOURCES.connect,
      ],
      additionalFrameSources: AD_POLICY_SOURCES.frame,
      additionalImageSources: Arr.filter(
        [...convexOrigins, ...standIn],
        (source) => source.startsWith("http:")
      ),
      additionalScriptSources: [
        ...Arr.filter(
          createLoopbackConnectSources(new URL(origins.adScriptUrl)),
          (source) => source.startsWith("http:")
        ),
        ...AD_POLICY_SOURCES.script,
        ...GOOGLE_ANALYTICS_POLICY_SOURCES.script,
      ],
    }),
    ...AGENT_DISCOVERY_HEADERS,
    { key: "tdm-reservation", value: "1" },
    { key: "tdm-policy", value: CONTENT_LICENSE_URL },
  ];
}

/** Reads the origins from the environment that the server and the build share. */
export function readWwwHeaderOrigins(): WwwHeaderOrigins {
  return {
    convexSiteUrl: convexSiteServerKeys().VITE_CONVEX_SITE_URL,
    convexUrl: agentTrustKeys().VITE_CONVEX_URL,
    posthogProxyHost: postHogProxyKeys().VITE_POSTHOG_PROXY_HOST,
    adScriptUrl: adScriptKeys().VITE_AD_SCRIPT_URL,
  };
}

const HeaderRuleSchema = Schema.Struct({
  /** The names of headers that a broader rule attaches and these addresses must not carry. */
  detach: Schema.String.pipe(Schema.Array, Schema.optionalKey),
  headers: Schema.Array(WwwHeaderSchema),
  path: Schema.String,
});

/** One address pattern of the `_headers` file, with the headers that its addresses carry. */
export type HeaderRule = typeof HeaderRuleSchema.Type;

/**
 * Writes the rules as the `_headers` file. Each header is an indented line under
 * its address pattern, the form that the static assets read, and each detached
 * header is an indented line that starts with `! `. A line over the platform
 * limit fails, so no header is dropped silently.
 */
export function renderHeadersFile(rules: readonly HeaderRule[]) {
  const lines = Arr.flatMap(rules, ({ detach = [], path, headers }) => [
    path,
    ...Arr.map(headers, ({ key, value }) => `  ${key}: ${value}`),
    ...Arr.map(detach, (key) => `  ! ${key}`),
  ]);
  const tooLong = Arr.findFirst(
    lines,
    (line) => line.length > MAX_HEADERS_LINE_LENGTH
  );
  if (Option.isSome(tooLong)) {
    return Result.fail(
      new WwwHeaderLineTooLong({ prefix: tooLong.value.slice(0, 40) })
    );
  }
  return Result.succeed(`${Arr.join(lines, "\n")}\n`);
}
