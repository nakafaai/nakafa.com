import { HashSet } from "effect";

/**
 * The first path segments that concrete application routes own. The public
 * route surfaces own their localized namespaces beside these. A signed Page
 * cannot take one of these roots, and no username can be one.
 */
export const APPLICATION_ROUTE_ROOTS = HashSet.make(
  "agent",
  "articles",
  "auth",
  "chat",
  "comment",
  "compare",
  "contributor",
  "features",
  "home",
  "notifications",
  "og",
  "onboarding",
  "operators",
  "pricing",
  "quran",
  "school",
  "search",
  "unsubscribe",
  "user",
  "verify"
);
