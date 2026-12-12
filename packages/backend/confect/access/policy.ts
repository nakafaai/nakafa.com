import type { GenericId, MiddlewareSpec } from "@confect/core";
import { Id } from "@repo/backend/confect/_generated/id";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import classGradesTable from "@repo/backend/confect/_generated/tables/classGrades";
import connectorConnectionsTable from "@repo/backend/confect/_generated/tables/connectorConnections";
import editorDocumentsTable from "@repo/backend/confect/_generated/tables/editorDocuments";
import examSittingsTable from "@repo/backend/confect/_generated/tables/examSittings";
import examsTable from "@repo/backend/confect/_generated/tables/exams";
import guardianLinksTable from "@repo/backend/confect/_generated/tables/guardianLinks";
import integrationClientsTable from "@repo/backend/confect/_generated/tables/integrationClients";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import reportCardsTable from "@repo/backend/confect/_generated/tables/reportCards";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantGrantsTable from "@repo/backend/confect/_generated/tables/tenantGrants";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import tenantPeriodsTable from "@repo/backend/confect/_generated/tables/tenantPeriods";
import tenantsTable from "@repo/backend/confect/_generated/tables/tenants";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import tenantVisitsTable from "@repo/backend/confect/_generated/tables/tenantVisits";
import type { kinds } from "@repo/backend/confect/access/catalog";
import { entries } from "@repo/backend/confect/access/catalog";
import type { Placement } from "@repo/backend/confect/access/decision";
import { decide } from "@repo/backend/confect/access/decision";
import { AccessDenied } from "@repo/backend/confect/access/errors";
import { Kind } from "@repo/backend/confect/access/kind";
import type { ClientPrincipal } from "@repo/backend/confect/access/principal";
import type { Rule } from "@repo/backend/confect/access/schema";
import type { TenantActor } from "@repo/backend/confect/journal/schema";
import { JournalEntry } from "@repo/backend/confect/journal/schema";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import type { Context } from "effect";
import {
  Array as Arr,
  Effect,
  HashMap,
  Option,
  Predicate,
  Record,
  Schema,
  Struct,
  Tuple,
} from "effect";

/** Active grants one Person may hold; the principal read takes one more to stay bounded. */
export const GRANT_LIMIT = 32;

/** One Person's active grants, bounded by the per-Person limit plus one. */
export const activeGrants = Effect.fn("access.grants.active")(function* (
  personId: GenericId.GenericId<"tenantPeople">
) {
  return yield* (yield* DatabaseReader)
    .table(tenantGrantsTable)
    .index("by_personId_and_status", (query) =>
      query.eq("personId", personId).eq("status", "active")
    )
    .take(GRANT_LIMIT + 1)
    .pipe(Effect.orDie);
});

/**
 * The table handle of each kind's subjects. A kind names its table, and a read
 * takes the handle, so a subject loads from its own table without loading the
 * definition of any other; a kind whose table has no handle here fails to compile.
 */
const subjectTables = {
  classGrades: classGradesTable,
  classes: classesTable,
  connectorConnections: connectorConnectionsTable,
  editorDocuments: editorDocumentsTable,
  examSittings: examSittingsTable,
  exams: examsTable,
  guardianLinks: guardianLinksTable,
  integrationClients: integrationClientsTable,
  reportCards: reportCardsTable,
  tenantCohorts: tenantCohortsTable,
  tenantGrants: tenantGrantsTable,
  tenantPeople: tenantPeopleTable,
  tenantPeriods: tenantPeriodsTable,
  tenantUnits: tenantUnitsTable,
  tenantVisits: tenantVisitsTable,
  tenants: tenantsTable,
} satisfies Record.ReadonlyRecord<(typeof kinds)[number]["table"], unknown>;

/** Loads one subject of a kind by ID; a missing document is `None`, never an error. */
const load = <const K extends (typeof kinds)[number]>(kind: K) =>
  Effect.fn("access.load")(function* (id: GenericId.GenericId<K["table"]>) {
    return yield* (yield* DatabaseReader)
      .table(Struct.get(subjectTables, Struct.get(kind, "table")))
      .get(id)
      .pipe(Effect.catchTag("DocumentDecodeError", Effect.die), Effect.option);
  });

/**
 * Implements one declared kind: which tenant a loaded row belongs to, where
 * it sits (at most one indexed read), and exactly its declared relations,
 * each checked at most once per subject. Rules come from the catalog, the
 * kind's own and every extension's. The implementation is a record of
 * callbacks, so its type lists their signatures.
 */
const make = <
  const K extends (typeof kinds)[number],
  Row extends Record.ReadonlyRecord<"_id", GenericId.GenericId<K["table"]>>,
>(
  kind: K,
  loadRow: (
    id: GenericId.GenericId<K["table"]>
  ) => Effect.Effect<Option.Option<Row>, never, DatabaseReader>,
  implementation: {
    place: (
      row: Row
    ) => Effect.Effect<typeof Placement.Type, never, DatabaseReader>;
    relations: Record.ReadonlyRecord<
      K["relations"][number],
      (
        row: Row,
        member: Member["Service"]
      ) => Effect.Effect<boolean, never, DatabaseReader>
    >;
    tenantOf: (row: Row) => GenericId.GenericId<"tenants">;
  }
) => {
  const name = Struct.get(kind, "kind");
  const Action = Kind.actions(entries, name);
  const Change = Kind.changes(entries, name);
  const Options = Kind.options(entries, name);
  const SubjectId = Id(Struct.get(kind, "table"));
  const rules = HashMap.fromIterable(
    Arr.flatMap(Kind.of(entries, name), (entry) =>
      Record.toEntries<string, Rule>(entry.actions)
    )
  );

  const relationsOf = Effect.fnUntraced(function* (
    row: Row,
    member: Member["Service"]
  ) {
    return HashMap.fromIterable(
      yield* Effect.forEach(
        Record.toEntries(implementation.relations),
        ([relation, holds]) =>
          holds(row, member).pipe(
            Effect.cached,
            Effect.map((cached) =>
              Tuple.make<
                [string, Effect.Effect<boolean, never, DatabaseReader>]
              >(relation, cached)
            )
          )
      )
    );
  });

  /**
   * Denies an action on a subject outside the caller's tenant. A missing
   * object and another tenant's object get the same denial, so an ID probe
   * reveals nothing.
   */
  const unknownSubject = Effect.fnUntraced(function* (
    action: typeof Action.Type
  ) {
    yield* Effect.logWarning("Access denied for an unknown subject.").pipe(
      Effect.annotateLogs({ action, kind: name })
    );
    return yield* new AccessDenied({ action, reason: "resource" });
  });

  /**
   * The subject as a decision reads it: its tenant, taken from its data, and
   * where it sits (at most one indexed read).
   */
  const subjectOf = Effect.fnUntraced(function* (row: Row) {
    return {
      ...(yield* implementation.place(row)),
      tenantId: implementation.tenantOf(row),
    };
  });

  /** The rule of one action of the kind; an action the kind does not rule is a defect. */
  const ruleOf = (action: typeof Action.Type) =>
    rules.pipe(
      HashMap.get(action),
      Option.match({
        onNone: () =>
          Effect.die(`Access action ${action} has no rule on kind ${name}.`),
        onSome: Effect.succeed,
      })
    );

  /**
   * Decides one action on a loaded subject. A row of another tenant is
   * refused by `decide` whichever path loaded it, and that refusal is the
   * denial a missing object gets.
   */
  const check = Effect.fn("access.check")(function* (
    action: typeof Action.Type,
    row: Row
  ) {
    const member = yield* Member;
    const rule = yield* ruleOf(action);
    const decision = yield* decide(
      action,
      rule,
      yield* subjectOf(row),
      member,
      yield* relationsOf(row, member)
    );
    if (decision === "resource") {
      return yield* unknownSubject(action);
    }
    if (decision !== "allow") {
      return yield* new AccessDenied({ action, reason: decision });
    }
  });

  /** Loads a subject by ID, then decides; a missing subject is denied like a foreign one. */
  const authorize = Effect.fn("access.authorize")(function* (
    action: typeof Action.Type,
    id: GenericId.GenericId<K["table"]>
  ) {
    const row = yield* loadRow(id).pipe(
      Effect.flatMap(
        Option.match({
          onNone: () => unknownSubject(action),
          onSome: Effect.succeed,
        })
      )
    );
    yield* check(action, row);
    return row;
  });

  /**
   * Loads a subject of the caller's tenant for an action that ADR 0041 allows on a locked row, deleting or restoring
   * it, whatever its state. A locked subject refuses every write on its row (ADR 0012), so such a function's own
   * school-level access decides the role, and this decides only the tenant: a missing subject and another tenant's
   * are denied as `resource`, as `authorize` denies them. Every other write goes through `authorize`.
   */
  const lifecycle = Effect.fn("access.lifecycle")(function* (
    action: typeof Action.Type,
    id: GenericId.GenericId<K["table"]>
  ) {
    const { tenant } = yield* Member;
    const row = yield* loadRow(id);
    if (
      Option.isNone(row) ||
      implementation.tenantOf(row.value) !== tenant._id
    ) {
      return yield* unknownSubject(action);
    }
    return row.value;
  });

  /**
   * Refuses a restore whose subject, given back its active state, would still be locked by what holds it, such as an
   * archived period or school, as `condition`, the way a write on a locked subject is refused.
   */
  const restorable = Effect.fn("access.restorable")(function* (
    action: typeof Action.Type,
    restored: Row
  ) {
    const { locked } = yield* implementation.place(restored);
    if (locked) {
      return yield* new AccessDenied({ action, reason: "condition" });
    }
  });

  /**
   * Whether an integration client may perform an action on a loaded subject (ADR 0029).
   * A client is decided by the rule, its action list, and its scope alone, so no relation
   * is read: `decide` returns before it reaches the relations for a client.
   */
  const allowsClient = Effect.fn("access.allowsClient")(function* (
    action: typeof Action.Type,
    row: Row,
    principal: typeof ClientPrincipal.Type
  ) {
    const rule = yield* ruleOf(action);
    const decision = yield* decide(
      action,
      rule,
      yield* subjectOf(row),
      principal,
      HashMap.empty()
    );
    return decision === "allow";
  });

  /** Whether an integration client may perform an action on the subject an ID names; a missing subject is closed. */
  const allowsClientOn = Effect.fn("access.allowsClientOn")(function* (
    action: typeof Action.Type,
    id: GenericId.GenericId<K["table"]>,
    principal: typeof ClientPrincipal.Type
  ) {
    const row = yield* loadRow(id);
    return (
      Option.isSome(row) && (yield* allowsClient(action, row.value, principal))
    );
  });

  /** The actions of this kind the caller may perform on a loaded subject; none on another tenant's. */
  const allowed = Effect.fn("access.allowed")(function* (row: Row) {
    const member = yield* Member;
    const subject = yield* subjectOf(row);
    const relations = yield* relationsOf(row, member);
    const granted = yield* rules.pipe(
      HashMap.toEntries,
      Effect.filter(([action, rule]) =>
        decide(action, rule, subject, member, relations).pipe(
          Effect.map((decision) => decision === "allow")
        )
      )
    );
    return Arr.filter(
      Arr.map(granted, ([action]) => action),
      Schema.is(Action)
    );
  });

  /**
   * Records one audited change about a subject in the caller's transaction,
   * so a failed or retried mutation leaves no entry. The entry's owner and
   * reference come from the row, never from the caller, so it is filed only
   * under the subject's space. The entry is decoded against the journal's union
   * first, so a change of another kind is refused before the insert. One insert
   * and no reads, so concurrent mutations never conflict here.
   */
  const record = Effect.fn("journal.record")(function* (
    actor: typeof TenantActor.Type,
    row: Row,
    change: typeof Change.Type
  ) {
    const entry = yield* Schema.decodeUnknownEffect(JournalEntry)({
      actor,
      change,
      owner: { kind: "tenant", tenantId: implementation.tenantOf(row) },
      subject: { id: row._id, kind: name },
    }).pipe(Effect.orDie);
    return yield* (yield* DatabaseWriter)
      .table(journalEntriesTable)
      .insert(entry)
      .pipe(Effect.orDie);
  });

  /**
   * The strategy of this kind's access middleware: decode the subject's ID
   * from the `arg` argument, authorize the action on it, and provide the row
   * as the kind's subject service. A second attachment of the same kind spec
   * would shadow the first subject, so it dies; handlers check further
   * objects of the kind with `authorize`.
   */
  const middleware = <I>(
    subject: Context.Key<I, Row>
  ): MiddlewareSpec.MiddlewareImpl<
    I,
    AccessDenied,
    DatabaseReader | Member,
    typeof Options.Type
  > =>
    Effect.fn("access.middleware")(function* (effect, { invocation, options }) {
      if (Option.isSome(yield* Effect.serviceOption(subject))) {
        return yield* Effect.die(
          `The ${name} access middleware is attached twice; check further ${name} objects with authorize.`
        );
      }
      const id = yield* Schema.decodeUnknownEffect(SubjectId)(
        Predicate.hasProperty(invocation.args, options.arg)
          ? invocation.args[options.arg]
          : undefined
      ).pipe(Effect.orDie);
      return yield* effect.pipe(
        Effect.provideService(subject, yield* authorize(options.action, id))
      );
    });

  return {
    allowed,
    allowsClient,
    allowsClientOn,
    authorize,
    check,
    lifecycle,
    middleware,
    record,
    restorable,
  };
};

/** Constructors a lane uses to implement its kinds. */
export const Authority = { load, make };
