import { FunctionImpl, GroupImpl } from "@confect/server";
import databaseSchema from "@repo/backend/confect/_generated/schema";
import { requireAuth } from "@repo/backend/confect/auth/session";
import { Document } from "@repo/backend/confect/editor/access";
import { documentAccess } from "@repo/backend/confect/editor/authority";
import spec from "@repo/backend/confect/editor/documents.spec";
import {
  clientRecordOf,
  snapshotOf,
  stepsThrough,
} from "@repo/backend/confect/editor/store";
import { clientView, stepView } from "@repo/backend/confect/editor/view";
import member from "@repo/backend/confect/middleware/member.impl";
import session from "@repo/backend/confect/middleware/session.impl";
import { Array as Arr, Effect, Layer, Option } from "effect";

/**
 * Reads a document for its editor and its previews: its snapshot, every step after the
 * snapshot up to the head, and the editor session's own record. A submit leaves at most
 * one read and one batch after the snapshot before a fold takes them in (`pendingRows`),
 * so the steps come with `take`, as the fold reads them. A page would not do: a client
 * that subscribes to this query has each run replay the end of its first page, which
 * belongs to another range once a fold moves the snapshot, and the run fails. The
 * editor reads on with `steps:since` from the last version it received. The record
 * answers only the session's own author.
 */
const open = FunctionImpl.make(
  databaseSchema,
  spec,
  "open",
  Effect.fn("editor.documents.open")(function* ({ clientId }) {
    const document = yield* Document;
    const { appUser } = yield* requireAuth().pipe(Effect.orDie);
    const snapshot = yield* snapshotOf(document._id);
    const steps = yield* stepsThrough(
      document._id,
      snapshot.version,
      document.head
    );
    const record = yield* clientRecordOf(document._id, clientId);
    return {
      client: record.pipe(
        Option.filter((own) => own.author === appUser._id),
        clientView
      ),
      snapshot: { content: snapshot.content, version: snapshot.version },
      steps: Arr.map(steps, stepView),
    };
  })
);

/**
 * Implements the documents group of `documents.spec.ts`: create and open. The
 * document access check provides the document to `open`.
 */
export default GroupImpl.make(databaseSchema, spec).pipe(
  Layer.provide(open),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(documentAccess),
  GroupImpl.finalize
);
