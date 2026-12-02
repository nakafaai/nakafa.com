"use client";

import type { ReactNode } from "react";
import { createContext, use } from "react";

/**
 * Whether components under a deferred visual hydration boundary are hydrating
 * server-drawn HTML from the initial page load rather than mounting fresh in
 * the browser.
 */
const ServedVisualContext = createContext(false);

/** Marks a deferred visual subtree as hydrating server-rendered markup. */
export function ServedVisual({
  children,
  value,
}: {
  readonly children: ReactNode;
  readonly value: boolean;
}) {
  return <ServedVisualContext value={value}>{children}</ServedVisualContext>;
}

/** Reads whether the enclosing deferred visual boundary hydrates served HTML. */
export function useServedVisual() {
  return use(ServedVisualContext);
}
