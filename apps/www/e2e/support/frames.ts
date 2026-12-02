import { SubmitReply } from "@repo/backend/confect/editor/view";
import { Array as Arr, Option, Schema } from "effect";

/** What a mutation and an action share: the function they call, and the `requestId` the server answers with. */
const callFields = {
  args: Schema.Array(Schema.Unknown),
  requestId: Schema.Finite,
  udfPath: Schema.String,
};

/** The realtime connection of the page to the backend. */
export const CONVEX_SOCKET = /\/api\/[^/]+\/sync/u;

/** A change the page sends, which the server answers with the same `requestId`. */
const MutationSchema = Schema.Struct({
  ...callFields,
  type: Schema.Literal("Mutation"),
});

/**
 * An action the page asks the server to run, such as an upload. It can write
 * as a mutation does, so it is a change too.
 */
const ActionSchema = Schema.Struct({
  ...callFields,
  type: Schema.Literal("Action"),
});

/**
 * The answer of a server that could not take a change or an action, as the
 * protocol words it. `errorData` is the typed failure a function throws on
 * purpose, which the page decodes; a server that broke sends none.
 */
const RefusalSchema = Schema.Struct({
  errorData: Schema.optionalKey(Schema.Unknown),
  logLines: Schema.Array(Schema.String),
  requestId: Schema.Finite,
  result: Schema.String,
  success: Schema.Literal(false),
  type: Schema.Literals(["MutationResponse", "ActionResponse"]),
});

/**
 * The frames the page sends that a step waits on. Any other frame decodes to
 * none. A query the page adds names its function and the `args` it asks with.
 */
export const SentSchema = Schema.Union([
  Schema.Struct({
    tokenType: Schema.Literal("User"),
    type: Schema.Literal("Authenticate"),
  }),
  MutationSchema,
  ActionSchema,
  Schema.Struct({
    modifications: Schema.Array(
      Schema.Struct({
        /** What an added query is called with: one record of arguments. */
        args: Schema.Unknown.pipe(Schema.Array, Schema.optionalKey),
        queryId: Schema.Finite,
        type: Schema.String,
        udfPath: Schema.optionalKey(Schema.String),
      })
    ),
    type: Schema.Literal("ModifyQuerySet"),
  }),
]);

/**
 * A frame from the server that tells the page what some queries now answer. A
 * change of the kind `QueryUpdated` carries the new answer as its `value`. A
 * decoded frame keeps only the fields described here.
 */
const TransitionSchema = Schema.Struct({
  modifications: Schema.Array(
    Schema.Struct({
      queryId: Schema.Finite,
      type: Schema.String,
      value: Schema.optionalKey(Schema.Unknown),
    })
  ),
  type: Schema.Literal("Transition"),
});

/**
 * The frames the server sends that a step waits on. A `ts` is a moment of the
 * database, which the protocol writes as eight bytes in Base64. A refused mutation
 * stored nothing, so its `ts` is null. A mutation's `result` is what the function
 * returned, or the message of its refusal. An action's answer may carry `success`,
 * and it is false when the server refused the action.
 */
export const GivenSchema = Schema.Union([
  Schema.Struct({
    requestId: Schema.Finite,
    result: Schema.optionalKey(Schema.Unknown),
    success: Schema.Boolean,
    ts: Schema.Uint8ArrayFromBase64.pipe(Schema.NullOr, Schema.optionalKey),
    type: Schema.Literal("MutationResponse"),
  }),
  Schema.Struct({
    success: Schema.optionalKey(Schema.Boolean),
    type: Schema.Literal("ActionResponse"),
  }),
  Schema.Struct({
    ...TransitionSchema.fields,
    endVersion: Schema.Struct({ ts: Schema.Uint8ArrayFromBase64 }),
  }),
]);

export const decodeSent = Schema.decodeOption(
  Schema.fromJsonString(SentSchema)
);
export const decodeGiven = Schema.decodeOption(
  Schema.fromJsonString(GivenSchema)
);
export const encodeRefusal = Schema.encodeSync(
  Schema.fromJsonString(RefusalSchema)
);

/**
 * The server's word that it no longer holds the connection's credentials, as Convex sends it once a token
 * expires: the page asks for a fresh token and signs in again. The page acts on a refusal of its current
 * auth version (`baseVersion`) or a newer one.
 */
const AuthErrorSchema = Schema.Struct({
  authUpdateAttempted: Schema.Boolean,
  baseVersion: Schema.Finite,
  error: Schema.String,
  type: Schema.Literal("AuthError"),
});
export const encodeAuthError = Schema.encodeSync(
  Schema.fromJsonString(AuthErrorSchema)
);
/** A change the page sends, which the server answers with a `MutationResponse`. */
export const isMutation = Schema.is(MutationSchema);
/** A call the server answers: a change or an action. */
export const isCall = Schema.is(Schema.Union([MutationSchema, ActionSchema]));

/** The moment of the database that a `ts` names: eight bytes, the least significant first. */
export const momentOf = (bytes: Uint8Array) =>
  Arr.reduceRight(
    Arr.fromIterable(bytes),
    0n,
    (moment, byte) => moment * 256n + BigInt(byte)
  );

/** The later of two moments. */
export const later = (one: bigint, other: bigint) =>
  one > other ? one : other;

/** The editor's submit, whose reply says whether its batch landed (ADR 0028). */
const EDITOR_SUBMIT = "editor/steps:submit";

/** A reply of the editor's submit. */
const isSubmitReply = Schema.is(SubmitReply);

/**
 * Whether the answer to a change leaves it open: the server refused the change, or the
 * editor's submit answered that its batch did not land (a stale version, a document the
 * contract refuses, or a fold), so the page sends the batch again (ADR 0028). `udfPath`
 * names the function of the change, when the change is known.
 */
export const leavesOpen = (
  udfPath: Option.Option<string>,
  success: boolean,
  result: unknown
) =>
  !success ||
  (Option.contains(udfPath, EDITOR_SUBMIT) &&
    isSubmitReply(result) &&
    result._tag !== "Accepted");

/**
 * A transition with every field it carries kept, so a step can change one
 * update and send the rest as the server wrote it. `GivenSchema` reads a
 * transition too, but a frame it decodes keeps only the fields it describes.
 */
const WholeTransitionSchema = Schema.StructWithRest(
  Schema.Struct({
    modifications: Schema.Array(
      Schema.StructWithRest(
        Schema.Struct({ queryId: Schema.Finite, type: Schema.String }),
        [Schema.Record(Schema.String, Schema.Unknown)]
      )
    ),
    type: Schema.Literal("Transition"),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
);
/** Reads a transition whole, or none for any other frame. */
export const decodeTransition = Schema.decodeOption(
  Schema.fromJsonString(WholeTransitionSchema)
);
/** Writes a whole transition back as the text of its frame. */
export const encodeTransition = Schema.encodeSync(
  Schema.fromJsonString(WholeTransitionSchema)
);

/** What a transition says about one query, with every field the server wrote. */
type Update = (typeof WholeTransitionSchema.Type)["modifications"][number];

/**
 * The transition `text` with each update that `replace` gives another one put
 * in its place, and every other field kept as the server wrote it. None when
 * `replace` gives none, and for a frame that is no transition.
 */
const replaceUpdatesIn = (
  text: string,
  replace: (update: Update) => Option.Option<Update>
) =>
  decodeTransition(text).pipe(
    Option.flatMap((transition) => {
      const replacements = Arr.map(transition.modifications, (update) =>
        replace(update)
      );
      if (!Arr.some(replacements, Option.isSome)) {
        return Option.none();
      }
      return Option.some(
        encodeTransition({
          ...transition,
          modifications: Arr.zipWith(
            transition.modifications,
            replacements,
            (update, replacement) => Option.getOrElse(replacement, () => update)
          ),
        })
      );
    })
  );

/**
 * The transition `text` with the answers to the queries `queryIds` turned into
 * the failure a server sends when the function throws: `data` is what the page
 * decodes as the typed failure of the function. None when the transition
 * updates none of those queries.
 */
export const failQueriesIn = (
  text: string,
  queryIds: readonly number[],
  data: unknown
) =>
  replaceUpdatesIn(text, (update) =>
    update.type === "QueryUpdated" && Arr.contains(queryIds, update.queryId)
      ? Option.some({
          errorData: data,
          errorMessage: "Refused by the test",
          journal: update.journal,
          logLines: [],
          queryId: update.queryId,
          type: "QueryFailed",
        })
      : Option.none()
  );

/**
 * The transition `text` with the value that each of the queries `queryIds`
 * answers changed by `change`, the way a backend that held other data would
 * answer, and the rest of each update as the server wrote it. None when the
 * transition updates none of those queries.
 */
export const changeAnswersIn = (
  text: string,
  queryIds: readonly number[],
  change: (value: unknown) => unknown
) =>
  replaceUpdatesIn(text, (update) =>
    update.type === "QueryUpdated" && Arr.contains(queryIds, update.queryId)
      ? Option.some({ ...update, value: change(update.value) })
      : Option.none()
  );

/**
 * The transition `text` with what the server said of each query that
 * `valueFor` knows turned into the update of a function that returned that
 * value, whatever the server said. None when the transition says nothing of
 * those queries.
 */
export const answerQueriesIn = (
  text: string,
  valueFor: (queryId: number) => Option.Option<unknown>
) =>
  replaceUpdatesIn(text, (update) =>
    Option.map(valueFor(update.queryId), (value) => ({
      journal: null,
      logLines: [],
      queryId: update.queryId,
      type: "QueryUpdated",
      value,
    }))
  );
