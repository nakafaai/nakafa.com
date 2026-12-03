import { captureAnalyticsEvent } from "@repo/analytics/posthog/capture";
import type { FunnelAnalyticsEvent } from "@repo/analytics/posthog/funnel";
import { decodeFunnelAnalyticsEvent } from "@repo/analytics/posthog/funnel";
import { Option } from "effect";

/**
 * Captures one schema-validated funnel event through the loaded baseline client,
 * or queues it until the deferred client finishes loading after first paint.
 * Excess or non-conforming properties are dropped so no PII leaves the browser.
 */
export function captureFunnelEvent(event: FunnelAnalyticsEvent) {
  const decoded = decodeFunnelAnalyticsEvent(event);
  if (Option.isNone(decoded)) {
    return;
  }
  captureAnalyticsEvent(decoded.value.name, decoded.value.properties);
}
