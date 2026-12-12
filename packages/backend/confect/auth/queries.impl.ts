import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import usersTable from "@repo/backend/confect/_generated/tables/users";
import spec from "@repo/backend/confect/auth/queries.spec";
import { getOptionalAppUserForRead } from "@repo/backend/confect/auth/session";
import session from "@repo/backend/confect/middleware/session.impl";
import { photoOf } from "@repo/backend/confect/users/picture";
import { Effect, Layer, Struct } from "effect";

/** The signed-in account, which holds the whole profile, so no component is read. */
const getCurrentUser = FunctionImpl.make(
  spec,
  "getCurrentUser",
  Effect.fn("auth.queries.getCurrentUser")(function* () {
    return yield* getOptionalAppUserForRead();
  })
);
const getUserById = FunctionImpl.make(
  spec,
  "getUserById",
  Effect.fn("auth.queries.getUserById")(function* (args) {
    const database = yield* DatabaseReader;
    const user = yield* database
      .table(usersTable)
      .get(args.userId)
      .pipe(
        Effect.catchTag("GetByIdFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (!user) {
      return null;
    }
    // The photo leaves the server only while the account shows it, so an animal
    // hides the photo from every reader.
    const photo = photoOf(user);
    return {
      ...Struct.pick(user, ["mascot", "picture"]),
      ...(photo === undefined ? {} : { image: photo }),
      name: user.name,
    };
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(getCurrentUser),
  Layer.provide(getUserById),
  Layer.provide(session),
  GroupImpl.finalize
);
