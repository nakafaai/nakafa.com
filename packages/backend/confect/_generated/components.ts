import { componentsGeneric } from "convex/server";

/**
 * Map from installed component names to their typed `ComponentApi` function
 * references.
 *
 * @category models
 */
export type Components = {
  "agentRateLimiter": import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"agentRateLimiter">;
  "auth": import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  "authGoogle": import("@convex-dev/auth/components/google/_generated/component.js").ComponentApi<"authGoogle">;
  "authPassword": import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  "authUsername": import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
  "nina": import("@convex-dev/agent/_generated/component.js").ComponentApi<"nina">;
  "posthog": import("@posthog/convex/_generated/component.js").ComponentApi<"posthog">;
  "presence": import("@convex-dev/presence/_generated/component.js").ComponentApi<"presence">;
  "resend": import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
  "tryoutSetRanks": import("@convex-dev/aggregate/_generated/component.js").ComponentApi<"tryoutSetRanks">;
  "workflow": import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflow">;
};

/**
 * Function references for the components installed with `app.use` in
 * `convex/convex.config.ts`. Select a component by its installed name, then pass a
 * reference to a Convex component API or native context.
 *
 * **Details**
 *
 * The registry is available before Convex code generation. Reading a reference
 * does not invoke the component function.
 *
 * @category references
 */
export const components: Components = componentsGeneric() as any;
