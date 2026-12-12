import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import journalEntriesTable from "@repo/backend/confect/_generated/tables/journalEntries";
import tenantPeopleTable from "@repo/backend/confect/_generated/tables/tenantPeople";
import { tenantAccess } from "@repo/backend/confect/access/authority";
import { ObjectRef } from "@repo/backend/confect/access/catalog";
import spec from "@repo/backend/confect/journal/audit.spec";
import { Actor, TenantActor } from "@repo/backend/confect/journal/schema";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import {
  Array as Arr,
  Effect,
  HashMap,
  Layer,
  Number as Num,
  Schema,
  Struct,
} from "effect";

/** The largest page one request reads. */
const PAGE_LIMIT = 100;

/** The most members the audit filter lists as actors. */
const ACTOR_LIMIT = 200;

/**
 * The member's tenant entries, newest first. Each Person named as an actor or
 * a subject on the page is read once, all of them concurrently. A tenant
 * entry's actor is a Person or scheduled work; an account there is a defect.
 */
const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("journal.audit.list")(function* ({ paginationOpts }) {
    const { tenant } = yield* Member;
    const reader = yield* DatabaseReader;
    const entries = yield* reader
      .table(journalEntriesTable)
      .index(
        "by_owner_tenantId",
        (query) => query.eq("owner.tenantId", tenant._id),
        "desc"
      )
      .paginate(
        Struct.assign(paginationOpts, {
          numItems: Num.min(paginationOpts.numItems, PAGE_LIMIT),
        })
      )
      .pipe(Effect.orDie);
    const people = Arr.dedupe(
      Arr.flatMap(entries.page, (entry) =>
        Arr.appendAll(
          Actor.matchOrElse(
            entry.actor,
            { person: (actor) => [actor.id] },
            () => []
          ),
          ObjectRef.matchOrElse(
            entry.subject,
            { person: (subject) => [subject.id] },
            () => []
          )
        )
      )
    );
    const names = HashMap.fromIterable(
      Arr.zip(
        people,
        yield* Effect.forEach(
          people,
          (id) =>
            reader
              .table(tenantPeopleTable)
              .get(id)
              .pipe(
                Effect.orDie,
                Effect.map((person) => person.name)
              ),
          { concurrency: "unbounded" }
        )
      )
    );
    const nameOf = Effect.fnUntraced(function* (id: (typeof people)[number]) {
      return yield* names.pipe(
        HashMap.get(id),
        Effect.fromOption,
        Effect.orDie
      );
    });
    const page = yield* Effect.forEach(entries.page, (entry) =>
      Effect.all({
        actor: Schema.decodeUnknownEffect(TenantActor)(entry.actor).pipe(
          Effect.orDie,
          Effect.flatMap(
            TenantActor.match({
              client: (actor) => Effect.succeed(Struct.pick(actor, ["kind"])),
              operator: (actor) => Effect.succeed(Struct.pick(actor, ["kind"])),
              person: (actor) =>
                Effect.map(nameOf(actor.id), (name) =>
                  Struct.assign(actor, { name })
                ),
              system: (actor) => Effect.succeed(actor),
            })
          )
        ),
        subjectName: ObjectRef.matchOrElse(
          entry.subject,
          { person: (subject) => Effect.asSome(nameOf(subject.id)) },
          () => Effect.succeedNone
        ),
      }).pipe(
        Effect.map(({ actor, subjectName }) => ({
          actor,
          at: entry._creationTime,
          change: entry.change,
          id: entry._id,
          subject: entry.subject,
          subjectName,
        }))
      )
    );
    return Struct.assign(entries, { page });
  })
);

/**
 * The members of the member's school, named, whatever their status, so the audit filter offers
 * every one of them as an actor, a removed member included, and not only the actors of the pages
 * loaded so far. One indexed read takes the first `ACTOR_LIMIT` members in the order they joined,
 * so a school with more members than that is listed only in part.
 */
const actors = FunctionImpl.make(
  spec,
  "actors",
  Effect.fn("journal.audit.actors")(function* () {
    const { tenant } = yield* Member;
    const people = yield* (yield* DatabaseReader)
      .table(tenantPeopleTable)
      .index("by_tenantId_and_kind", (query) =>
        query.eq("tenantId", tenant._id).eq("kind", "member")
      )
      .take(ACTOR_LIMIT)
      .pipe(Effect.orDie);
    return Arr.map(people, (person) => ({ id: person._id, name: person.name }));
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(list),
  Layer.provide(actors),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(tenantAccess),
  GroupImpl.finalize
);
