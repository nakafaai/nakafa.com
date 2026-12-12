import type { ExamSittingsDoc } from "@repo/backend/confect/_generated/docs";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import examSittingsTable from "@repo/backend/confect/_generated/tables/examSittings";
import tenantCohortsTable from "@repo/backend/confect/_generated/tables/tenantCohorts";
import tenantUnitsTable from "@repo/backend/confect/_generated/tables/tenantUnits";
import { Exam } from "@repo/backend/confect/exams/access";
import { examAccess } from "@repo/backend/confect/exams/authority";
import { examSummary } from "@repo/backend/confect/exams/exam";
import { roomRow } from "@repo/backend/confect/exams/rooms";
import spec from "@repo/backend/confect/exams/rooms.spec";
import { sittingAuthority } from "@repo/backend/confect/exams/sittings/authority";
import member from "@repo/backend/confect/middleware/member.impl";
import { Member } from "@repo/backend/confect/middleware/member.spec";
import session from "@repo/backend/confect/middleware/session.impl";
import { tenantAuthority } from "@repo/backend/confect/tenancy/authority";
import type { PaginationOptions } from "convex/server";
import { Array as Arr, Effect, Layer, Number as Num, Struct } from "effect";

/** The most rooms that one page of an exam's list holds. A larger request is clamped to it. */
const ROOM_PAGE_LIMIT = 50;

/**
 * One stored room as the list shows it. A room of a cohort names the cohort, and any other room
 * names its unit. Both are read in the unit's time zone, which the room's times are read in.
 */
const roomOf = Effect.fn("exams.rooms.room")(function* (
  row: ExamSittingsDoc,
  canChange: boolean
) {
  const reader = yield* DatabaseReader;
  const unit = yield* reader
    .table(tenantUnitsTable)
    .get(row.unitId)
    .pipe(Effect.orDie);
  if (row.cohortId === null) {
    return roomRow(row, unit.name, unit.timeZone, canChange);
  }
  const cohort = yield* reader
    .table(tenantCohortsTable)
    .get(row.cohortId)
    .pipe(Effect.orDie);
  return roomRow(row, cohort.name, unit.timeZone, canChange);
});

/**
 * One page of the exam's rooms that a search reads: the rooms whose names match it, best match
 * first, in one state or in any. Each word of the search matches a word of the name whole, and its
 * last word matches as a prefix, so a search reads as it is typed.
 */
const searchedRooms = Effect.fn("exams.rooms.searched")(function* (
  examId: ExamSittingsDoc["examId"],
  search: string,
  state: ExamSittingsDoc["state"] | undefined,
  options: PaginationOptions
) {
  return yield* (yield* DatabaseReader)
    .table(examSittingsTable)
    .search("search_room", (index) => {
      const room = index.search("room", search).eq("examId", examId);
      return state === undefined ? room : room.eq("state", state);
    })
    .paginate(options)
    .pipe(Effect.orDie);
});

/**
 * One page of the rooms of the exam, in the order the opening times give them, from the
 * earliest. The index reads the exam's rooms in that order, and an optional state narrows
 * the page in the same read. A search reads the rooms whose names match it instead, best match
 * first (`searchedRooms`). Each room is kept only if the caller's sitting view allows it,
 * so a Principal or a Deputy sees the rooms of the school and a Teacher sees the rooms of their
 * units. A room the caller may change is one that is scheduled, that the caller may proctor, and
 * that the caller scheduled or may change as an Admin, which is the check `cancel` and `reschedule`
 * make. A page asks for at most `ROOM_PAGE_LIMIT` rooms, and a larger request is clamped.
 */
const list = FunctionImpl.make(
  spec,
  "list",
  Effect.fn("exams.rooms.list")(function* ({ paginationOpts, search, state }) {
    const exam = yield* Exam;
    const member = yield* Member;
    const isAdmin = Arr.contains(
      yield* tenantAuthority.allowed(member.tenant),
      "tenant.manage"
    );
    const rooms = (yield* DatabaseReader)
      .table(examSittingsTable)
      .index("by_examId_and_opensAt", (query) => query.eq("examId", exam._id));
    const options = Struct.assign(paginationOpts, {
      numItems: Num.clamp(paginationOpts.numItems, {
        maximum: ROOM_PAGE_LIMIT,
        minimum: 1,
      }),
    });
    const page =
      search === undefined
        ? yield* (
            state === undefined
              ? rooms.paginate(options)
              : rooms.paginate(options, (filter) =>
                  filter.eq(filter.field("state"), state)
                )
          ).pipe(Effect.orDie)
        : yield* searchedRooms(exam._id, search, state, options);
    const allowed = yield* Effect.forEach(page.page, (row) =>
      sittingAuthority
        .allowed({ ...row, exam })
        .pipe(Effect.map((actions) => ({ actions, row })))
    );
    const viewable = Arr.filter(allowed, ({ actions }) =>
      Arr.contains(actions, "sitting.view")
    );
    const rows = yield* Effect.forEach(viewable, ({ actions, row }) =>
      roomOf(
        row,
        row.state === "scheduled" &&
          Arr.contains(actions, "sitting.schedule") &&
          (row.scheduledBy === member.person._id || isAdmin)
      )
    );
    return Struct.assign(page, { page: rows });
  })
);

/** The summary of the exam whose rooms the list shows, for the page's header. */
const exam = FunctionImpl.make(
  spec,
  "exam",
  Effect.fn("exams.rooms.exam")(function* () {
    return examSummary(yield* Exam);
  })
);

/** Implements the rooms group of `rooms.spec.ts`: the list of an exam's rooms, and the exam's summary. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(list),
  Layer.provide(exam),
  Layer.provide(session),
  Layer.provide(member),
  Layer.provide(examAccess),
  GroupImpl.finalize
);
