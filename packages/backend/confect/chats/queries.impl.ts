import { FunctionImpl, GroupImpl } from "@confect/server";
import databaseSchema from "@repo/backend/confect/_generated/schema";
import { QueryCtx as QueryCtxService } from "@repo/backend/confect/_generated/services";
import { getOptionalAppUserForRead } from "@repo/backend/confect/auth/session";
import { readChat } from "@repo/backend/confect/chats/access/read";
import { listChats } from "@repo/backend/confect/chats/list";
import spec from "@repo/backend/confect/chats/queries.spec";
import { findShare, openShareToken } from "@repo/backend/confect/chats/share";
import { openChat } from "@repo/backend/confect/chats/title";
import sessionMiddleware from "@repo/backend/confect/middleware/session.impl";
import { Effect, Layer } from "effect";

const getOwnChats = FunctionImpl.make(
  databaseSchema,
  spec,
  "getOwnChats",
  Effect.fn("chats.queries.getOwnChats")(function* (args) {
    const viewer = yield* getOptionalAppUserForRead();
    if (!viewer) {
      return {
        continueCursor: "",
        isDone: true,
        page: [],
      };
    }
    return yield* listChats({ ...args, userId: viewer.appUser._id });
  })
);
/** The title of a chat for its owner; a chat id alone gives no title. */
const getChatTitle = FunctionImpl.make(
  databaseSchema,
  spec,
  "getChatTitle",
  Effect.fn("chats.queries.getChatTitle")(function* (args) {
    const ctx = yield* QueryCtxService;
    const chatId = ctx.db.normalizeId("chats", args.chatId);
    if (chatId === null) {
      return null;
    }
    // A hidden chat and a missing one read alike, so no stranger learns which it is.
    const viewer = yield* getOptionalAppUserForRead();
    const title = yield* readChat(chatId, viewer?.appUser._id ?? null).pipe(
      Effect.flatMap(openChat),
      Effect.map((chat) => chat.title ?? null),
      Effect.catchTag("ChatAccessError", () => Effect.succeed(null))
    );
    return { title };
  })
);
/**
 * The token of a chat's share, for the owner who copies the link. Anyone else
 * gets none, and so does the owner of a chat that is not shared.
 */
const getShareToken = FunctionImpl.make(
  databaseSchema,
  spec,
  "getShareToken",
  Effect.fn("chats.queries.getShareToken")(function* (args) {
    const viewer = yield* getOptionalAppUserForRead();
    if (!viewer) {
      return null;
    }
    const share = yield* findShare(args.chatId);
    if (share?.userId !== viewer.appUser._id) {
      return null;
    }
    return yield* openShareToken(share);
  })
);
export default GroupImpl.make(databaseSchema, spec).pipe(
  Layer.provide(getOwnChats),
  Layer.provide(getChatTitle),
  Layer.provide(getShareToken),
  Layer.provide(sessionMiddleware),
  GroupImpl.finalize
);
