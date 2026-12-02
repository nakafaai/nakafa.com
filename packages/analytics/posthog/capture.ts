import type { OperationalExceptionProperties } from "@repo/analytics/posthog/exception";
import {
  createOperationalException,
  decodeOperationalExceptionProperties,
} from "@repo/analytics/posthog/exception";
import type { FunnelAnalyticsEvent } from "@repo/analytics/posthog/funnel";
import { decodeFunnelAnalyticsEvent } from "@repo/analytics/posthog/funnel";
import { Array as Arr, MutableRef, Option } from "effect";
import type { PostHog } from "posthog-js";

/**
 * The PostHog client methods that the browser runtime calls. This leaf owns the
 * loaded client, so error boundaries can report without the consent and identity
 * graph that the runtime loads.
 */
export type BrowserAnalyticsClient = Pick<
  PostHog,
  | "capture"
  | "captureException"
  | "get_explicit_consent_status"
  | "get_property"
  | "identify"
  | "init"
  | "opt_in_capturing"
  | "opt_out_capturing"
  | "register"
  | "reset"
  | "setPersonProperties"
>;

/** Sends one handled exception or funnel event through a client that has loaded. */
type ClientCapture = (client: BrowserAnalyticsClient) => void;

const analyticsClient = MutableRef.make<BrowserAnalyticsClient | undefined>(
  undefined
);

/**
 * Handled exceptions and funnel events raised before the baseline client loads,
 * in the order they happened. The idle wait can run for seconds, so these wait
 * here and reach PostHog once the client exists. Each queue keeps its first
 * entries and stops there, so a load that never completes cannot grow it
 * without limit.
 */
const PENDING_CAPTURE_LIMIT = 20;
const pendingExceptionCaptures = MutableRef.make<readonly ClientCapture[]>([]);
const pendingEventCaptures = MutableRef.make<readonly ClientCapture[]>([]);

/** Returns the baseline client once it has loaded, and undefined before that. */
export function readAnalyticsClient() {
  return MutableRef.get(analyticsClient);
}

/**
 * Publishes the loaded baseline client, then sends the exceptions and funnel
 * events that waited for it, and empties both queues.
 */
export function publishAnalyticsClient(client: BrowserAnalyticsClient) {
  MutableRef.set(analyticsClient, client);
  Arr.forEach(MutableRef.get(pendingExceptionCaptures), (capture) =>
    capture(client)
  );
  MutableRef.set(pendingExceptionCaptures, []);
  Arr.forEach(MutableRef.get(pendingEventCaptures), (capture) =>
    capture(client)
  );
  MutableRef.set(pendingEventCaptures, []);
}

/** Sends one capture through the published client, or holds it in a bounded queue until it loads. */
function sendOrQueue(
  queue: MutableRef.MutableRef<readonly ClientCapture[]>,
  capture: ClientCapture
) {
  const client = MutableRef.get(analyticsClient);
  if (client) {
    capture(client);
    return;
  }
  const pending = MutableRef.get(queue);
  if (pending.length < PENDING_CAPTURE_LIMIT) {
    MutableRef.set(queue, Arr.append(pending, capture));
  }
}

/**
 * Captures one handled client exception through the always-on baseline.
 *
 * The minimized operational payload carries no identity or user content, so
 * scrubbed reliability reporting stays available in every consent state. The
 * baseline before_send gate additionally minimizes event URLs. Before the
 * baseline client loads, the capture waits in a bounded queue and is sent once
 * the client loads.
 */
export function captureException(
  error: unknown,
  properties: OperationalExceptionProperties
) {
  const decodedProperties = decodeOperationalExceptionProperties(properties);
  if (Option.isNone(decodedProperties)) {
    return;
  }
  sendOrQueue(pendingExceptionCaptures, (client) =>
    client.captureException(
      createOperationalException(error, decodedProperties.value),
      decodedProperties.value
    )
  );
}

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
  sendOrQueue(pendingEventCaptures, (client) =>
    client.capture(decoded.value.name, decoded.value.properties)
  );
}
