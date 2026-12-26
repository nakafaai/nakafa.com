// @vitest-environment node

import { Providers, Zone } from "@alchemy.run/cloudflare";
import { expect, it } from "@effect/vitest";
import { inMemoryState, Stack, Stage } from "alchemy";
import { collection } from "alchemy/Provider";
import { Effect, Layer } from "effect";
import { deployNakafaRedirects } from "#www/deploy/redirect";
import { NAKAFA_ZONE } from "#www/deploy/stage";

const STUDIO_EXEMPTION =
  /not http\.host in \{[^}]*"studio\.nakafa\.com"[^}]*\} and \(http\.request\.uri\.path in /u;

/** Compile the zone rules without credentials or a Cloudflare connection. */
const redirects = Stack(
  "Nakafa",
  {
    providers: Layer.effect(Providers, collection([])),
    state: inMemoryState(),
  },
  Effect.gen(function* () {
    const zone = yield* Zone.Zone("NakafaZone", { name: NAKAFA_ZONE });
    yield* deployNakafaRedirects(zone);
  })
);

it.effect(
  "leaves Studio out of the redirect for locale pages on subdomains",
  () =>
    Effect.gen(function* () {
      const { resources } = yield* redirects.pipe(
        Effect.provideService(Stage, "prod")
      );
      expect(resources.NakafaRedirects?.Props.rules).toContainEqual(
        expect.objectContaining({
          action: "redirect",
          enabled: true,
          expression: expect.stringMatching(STUDIO_EXEMPTION),
        })
      );
    })
);
