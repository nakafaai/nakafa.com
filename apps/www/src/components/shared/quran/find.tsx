import { lazy } from "@repo/design-system/lib/lazy";
import { Effect } from "effect";
import { Suspense, useState, useTransition } from "react";
import {
  QuranSurahSearchField,
  QuranSurahSearchIcon,
} from "@/components/shared/quran/search";

const loadJump = () => import("@/components/shared/quran/jump");

/** The surah picker, which no surah page needs before the reader turns to the search. */
const QuranSurahPicker = lazy(() =>
  loadJump().then((module) => ({ default: module.QuranSurahPicker }))
);

/** Starts the load on intent. A load that fails here is the press's to meet, through the lazy picker. */
const warmJump = () =>
  Effect.tryPromise(loadJump).pipe(Effect.ignore, Effect.runPromise);

/**
 * The search of a surah page's header, beside its actions: a field on a wide
 * screen, its icon on a phone. Until the first press it is a plain button, so
 * the picker stays out of the page's first JavaScript: a pointer over it or a
 * focus on it starts the load, and the press opens the picker once it arrives.
 * The press is a transition, so the button stays on screen while it loads.
 */
export function QuranSurahFind() {
  const [isPressed, setIsPressed] = useState(false);
  const [, startTransition] = useTransition();
  const press = () => startTransition(() => setIsPressed(true));

  return (
    <Suspense fallback={null}>
      {isPressed ? (
        <QuranSurahPicker />
      ) : (
        <>
          <span className="max-md:hidden">
            <QuranSurahSearchField
              aria-haspopup="dialog"
              onClick={press}
              onFocus={warmJump}
              onPointerEnter={warmJump}
              type="button"
            />
          </span>
          <span className="md:hidden">
            <QuranSurahSearchIcon
              aria-haspopup="dialog"
              onClick={press}
              onPointerDown={warmJump}
              type="button"
            />
          </span>
        </>
      )}
    </Suspense>
  );
}
