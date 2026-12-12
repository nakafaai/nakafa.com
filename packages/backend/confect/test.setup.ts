// This repo passes an explicit module map because convex-test's default
// module discovery does not work reliably in this workspace layout.
/// <reference types="vite/client" />

import { TestConfect } from "@confect/test";
import convexSchema from "@repo/backend/confect/_generated/convexSchema";
import type schema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
export const convexModules = import.meta.glob([
  "../convex/**/*.ts",
  "!../convex/**/*.test.ts",
]);
export const Confect = TestConfect.TestConfect<typeof schema>();
export const confectLayer = TestConfect.layer<typeof schema>(
  tableNames,
  convexSchema,
  convexModules
);
