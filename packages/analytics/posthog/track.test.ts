import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";

const loadCapture = () =>
  Effect.promise(() => import("@repo/analytics/posthog/capture"));
const loadTrack = () =>
  Effect.promise(() => import("@repo/analytics/posthog/track"));

/** A PostHog client stub whose capture method is asserted by funnel tracking tests. */
function createClient() {
  return {
    capture: vi.fn(),
    captureException: vi.fn(),
    get_explicit_consent_status: vi.fn(),
    get_property: vi.fn(),
    identify: vi.fn(),
    init: vi.fn(),
    opt_in_capturing: vi.fn(),
    opt_out_capturing: vi.fn(),
    register: vi.fn(),
    reset: vi.fn(),
    setPersonProperties: vi.fn(),
  };
}

describe("analytics/posthog-track", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it.effect(
    "holds a funnel event until the client is published and sends immediately once published",
    () =>
      Effect.gen(function* () {
        const capture = yield* loadCapture();
        const track = yield* loadTrack();
        const client = createClient();

        track.captureFunnelEvent({
          name: "marketing cta clicked",
          properties: { cta: "pro-upgrade", locale: "id", surface: "pricing" },
        });
        expect(client.capture).not.toHaveBeenCalled();

        capture.publishAnalyticsClient(client);
        expect(client.capture).toHaveBeenCalledExactlyOnceWith(
          "marketing cta clicked",
          { cta: "pro-upgrade", locale: "id", surface: "pricing" }
        );

        track.captureFunnelEvent({
          name: "nina paywall viewed",
          properties: { plan: "free", surface: "nina-chat" },
        });
        expect(client.capture).toHaveBeenCalledTimes(2);
        expect(client.capture).toHaveBeenLastCalledWith("nina paywall viewed", {
          plan: "free",
          surface: "nina-chat",
        });
      })
  );

  it.effect(
    "drops invalid funnel events carrying non-conforming properties",
    () =>
      Effect.gen(function* () {
        const capture = yield* loadCapture();
        const track = yield* loadTrack();
        const client = createClient();
        capture.publishAnalyticsClient(client);

        const invalidProperties = {
          cta: "pro-upgrade" as const,
          email: "hidden@example.com",
          locale: "en" as const,
          surface: "pricing" as const,
        };
        track.captureFunnelEvent({
          name: "marketing cta clicked",
          properties: invalidProperties,
        });

        expect(client.capture).not.toHaveBeenCalled();
      })
  );
});
