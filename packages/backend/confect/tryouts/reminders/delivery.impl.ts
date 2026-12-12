import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/tryouts/reminders/delivery.spec";
import { renderReminderEmail } from "@repo/email/templates/reminder/email";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "render", renderReminderEmail)),
  GroupImpl.finalize
);
