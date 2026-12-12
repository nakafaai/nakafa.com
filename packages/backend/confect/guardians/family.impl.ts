import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classesTable from "@repo/backend/confect/_generated/tables/classes";
import insightNarrativesTable from "@repo/backend/confect/_generated/tables/insightNarratives";
import { GuardianLink } from "@repo/backend/confect/guardians/access";
import {
  guardianLinkAccess,
  guardianLinkAuthority,
} from "@repo/backend/confect/guardians/authority";
import spec from "@repo/backend/confect/guardians/family.spec";
import {
  childViewOf,
  countMismatch,
  endLink,
  grantConsent,
  isLive,
  linksOfGuardian,
} from "@repo/backend/confect/guardians/link";
import { NISN_TRIES } from "@repo/backend/confect/guardians/schema";
import { narrativeField } from "@repo/backend/confect/insight/schema";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import { releasedGradesOf } from "@repo/backend/confect/records/grades/released";
import {
  blindNisn,
  rosterEntryOf,
  schoolKeys,
} from "@repo/backend/confect/roster/entry";
import { Nisn } from "@repo/backend/confect/roster/schema";
import { personActor } from "@repo/backend/confect/tenancy/actor";
import { openText } from "@repo/backend/confect/vault/text";
import {
  Array as Arr,
  Clock,
  Effect,
  Layer,
  Option,
  Schema,
  String as Str,
} from "effect";

/** The narratives one child shows: one for each of their classes, and a child has few. */
const NARRATIVE_PAGE = 30;

/**
 * The children whose links name the caller, each as the guardian sees it. A link
 * the guardian may not view is left out, and an ended link stays in the list so a
 * withdrawal reads as done.
 */
const children = FunctionImpl.make(
  spec,
  "children",
  Effect.fn("guardians.family.children")(function* () {
    const { person } = yield* Member;
    const links = yield* linksOfGuardian(person._id);
    const visible = yield* Effect.filter(links, (link) =>
      guardianLinkAuthority
        .allowed(link)
        .pipe(Effect.map((actions) => Arr.contains(actions, "guardian.view")))
    );
    const now = yield* Clock.currentTimeMillis;
    return yield* Effect.forEach(visible, (link) => childViewOf(link, now));
  })
);

/**
 * The guardian's second check: the child's NISN, compared with the roster through
 * its blind under the school key, so no plain NISN is read (ADR 0034). A match
 * grants consent with the method `address_nisn`. A mismatch, a roster without a NISN,
 * a closed link, and a link past its checks all read as `refused`, the words of a
 * wrong code, and only a mismatch is counted for staff to see.
 */
const confirm = FunctionImpl.make(
  spec,
  "confirm",
  Effect.fn("guardians.family.confirm")(function* ({ nisn }) {
    const { person: guardian } = yield* Member;
    const link = yield* GuardianLink;
    const now = yield* Clock.currentTimeMillis;
    if (link.state.status === "verified") {
      return "verified";
    }
    const typed = Schema.decodeOption(Nisn)(Str.trim(nisn));
    const entry = Option.flatMap(
      yield* rosterEntryOf(link.studentPersonId),
      (row) => Option.fromNullishOr(row.nisn)
    );
    if (
      !isLive(link, now) ||
      link.mismatches >= NISN_TRIES ||
      Option.isNone(entry)
    ) {
      return "refused";
    }
    const blind = yield* Option.match(typed, {
      onNone: () => Effect.succeedNone,
      onSome: (value) =>
        schoolKeys(link.tenantId).pipe(
          Effect.flatMap((keys) => blindNisn(keys, value)),
          Effect.asSome
        ),
    });
    if (!Option.contains(blind, entry.value.blind)) {
      yield* countMismatch(link);
      return "refused";
    }
    yield* grantConsent(link, "address_nisn", guardian, personActor(guardian));
    return "verified";
  })
);

/**
 * The guardian withdraws consent. It applies at once: the `withdrawn` ledger row,
 * the end of the relation, and `guardian.withdrawn`, in one transaction. A pending
 * link ends without a ledger row, because no consent stood.
 */
const withdraw = FunctionImpl.make(
  spec,
  "withdraw",
  Effect.fn("guardians.family.withdraw")(function* () {
    const { person: guardian } = yield* Member;
    const link = yield* GuardianLink;
    const now = yield* Clock.currentTimeMillis;
    const ended =
      link.state.status === "ended"
        ? link
        : yield* endLink(link, "withdrawn", personActor(guardian), guardian);
    return yield* childViewOf(ended, now);
  })
);

/**
 * The child's released grades, which a verified link opens (ADR 0012, ADR 0034).
 * Drafts never leave the server, and each grade is judged by the scheme its entry
 * named.
 */
const grades = FunctionImpl.make(
  spec,
  "grades",
  Effect.fn("guardians.family.grades")(function* () {
    const link = yield* GuardianLink;
    return yield* releasedGradesOf(link.studentPersonId);
  })
);

/**
 * What the child's teachers shared about the child, which a verified link opens (ADR 0035). A narrative a teacher
 * has not shared, or took back, stays closed.
 */
const narratives = FunctionImpl.make(
  spec,
  "narratives",
  Effect.fn("guardians.family.narratives")(function* () {
    const link = yield* GuardianLink;
    const reader = yield* DatabaseReader;
    const rows = yield* reader
      .table(insightNarrativesTable)
      .index("by_personId", (query) =>
        query.eq("personId", link.studentPersonId)
      )
      .take(NARRATIVE_PAGE)
      .pipe(Effect.orDie);
    const keys = yield* schoolKeys(link.tenantId);
    return yield* Effect.forEach(
      Arr.filter(rows, (row) => row.sharedAt !== undefined),
      (row) =>
        Effect.gen(function* () {
          const klass = yield* reader.table(classesTable).get(row.classId);
          return {
            className: klass.name,
            id: row._id,
            text: yield* openText(keys, narrativeField(row), row.sealedText),
          };
        }).pipe(Effect.orDie)
    );
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(narratives),
  Layer.provide(children),
  Layer.provide(confirm),
  Layer.provide(withdraw),
  Layer.provide(grades),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(guardianLinkAccess),
  GroupImpl.finalize
);
