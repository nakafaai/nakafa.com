import { LocaleSchema } from "@repo/internationalization/src/locale";
import { publicSegment } from "@repo/internationalization/src/pathnames";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { lessonMapPath } from "@/lib/routing/public/moved";
import { readMovedPath } from "@/lib/routing/public/moved.server";
import { permanentRedirect } from "@/lib/routing/public/redirect";

/** The segments of a lesson path after its locale: namespace, subject, topic and lesson. */
const LESSON_SEGMENTS = 4;

/**
 * The permanent redirect of an address that a retired lesson answered, to the
 * lesson that succeeds it in the same locale, or none. Only a lesson address in
 * its own locale's material namespace reads the map, and only that locale's map,
 * so a former path never moves into another locale.
 */
export const readLessonRedirect = Effect.fn("www.routing.lesson.redirect")(
  function* (pathname: string) {
    const [locale, ...segments] = Arr.filter(pathname.split("/"), Boolean);
    if (
      !Schema.is(LocaleSchema)(locale) ||
      segments.length !== LESSON_SEGMENTS ||
      segments[0] !== publicSegment("materials", locale)
    ) {
      return null;
    }
    const successor = yield* readMovedPath(
      lessonMapPath(locale),
      Arr.join(segments, "/")
    );
    return Option.match(successor, {
      onNone: () => null,
      onSome: (publicPath) => permanentRedirect(`/${locale}/${publicPath}`),
    });
  }
);
