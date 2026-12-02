import { Effect } from "effect";
import type { Locale } from "use-intl";
import { readTryoutEntryPath } from "@/components/tryout/route/hub.server";
import { getShellArticleNavigation } from "@/lib/content/article/navigation";
import { getShellPageNavigation } from "@/lib/content/page/navigation";

/**
 * Reads the site shell navigation of one locale: the article categories, the
 * signed pages, and the try-out entry, the public path of the country that
 * "Try out" opens, or null when the locale has no try-outs.
 */
export const readMarketingShell = Effect.fn("www.marketing.shell.read")(
  function* (locale: Locale) {
    const [articleNavigation, pageNavigation, tryoutEntry] = yield* Effect.all(
      [
        getShellArticleNavigation(locale),
        getShellPageNavigation(locale),
        readTryoutEntryPath(locale),
      ],
      { concurrency: "unbounded" }
    );
    return {
      articleNavigation,
      pageNavigation,
      tryoutEntry,
    };
  }
);
