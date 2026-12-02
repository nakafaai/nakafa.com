"use client";

import {
  DrawnBlockMath,
  DrawnInlineMath,
} from "@repo/design-system/components/markdown/drawn";
import { lazy } from "@repo/design-system/lib/lazy";
import { useHydrated } from "@tanstack/react-router";
import { Option } from "effect";
import { useState } from "react";
import { useServedVisual } from "@/lib/content/renderer/client/served";
import { SETTLED_RENDERER } from "@/lib/static/settle";

/** KaTeX and the formula it draws, which a page's first load never asks for. */
const Drawing = lazy(() =>
  import("@/lib/content/renderer/client/base/katex").then((module) => ({
    default: module.KatexFormula,
  }))
);

/**
 * Draws one formula of a lesson from its TeX. The server draws it with KaTeX
 * into the page's HTML. A formula the browser hydrates keeps that markup: it
 * renders the same element with empty markup, which React never sets on an
 * element it hydrates, so the first load runs no KaTeX and the page's data holds
 * only the TeX. It keeps the markup only while its TeX is the one it hydrated
 * with: a client navigation to another lesson may hand the same component new
 * TeX, and it then draws that, as a formula that mounts on a navigation does,
 * with KaTeX, whose code the navigation loads before it shows the page
 * (`settle.ts`).
 *
 * A formula that the server knows may mount only in the browser, such as a
 * scene's label in a canvas overlay, comes with the `markup` the server drew for
 * its TeX, and shows that instead of drawing it (`formula.server.tsx`).
 */
function FormulaMarkup({
  display,
  markup,
  math,
}: {
  readonly display: boolean;
  readonly markup?: string;
  readonly math: string;
}) {
  const hydrated = useHydrated();
  const servedVisual = useServedVisual();
  // Read once, when the formula mounts: the TeX whose markup the server drew,
  // when the browser hydrates the formula either during initial page hydration
  // or when a deferred visual hydration boundary wakes up with SSR HTML intact.
  const [served] = useState(() =>
    (!hydrated || (servedVisual && markup === undefined)) &&
    typeof document !== "undefined"
      ? Option.some(math)
      : Option.none()
  );
  if (Option.contains(served, math)) {
    return display ? <DrawnBlockMath html="" /> : <DrawnInlineMath html="" />;
  }
  if (markup !== undefined) {
    return display ? (
      <DrawnBlockMath html={markup} />
    ) : (
      <DrawnInlineMath html={markup} />
    );
  }
  return <Drawing display={display} math={math} />;
}

export const FormulaDrawing = Object.assign(FormulaMarkup, {
  [SETTLED_RENDERER]: Drawing,
});
