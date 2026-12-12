import type { GenericId } from "@confect/core";
import { DatabaseReader } from "@repo/backend/confect/_generated/services";
import classroomStarsTable from "@repo/backend/confect/_generated/tables/classroomStars";
import { Array as Arr, Effect, HashSet } from "effect";

/** The most stars one Person keeps in one class library. */
export const STAR_LIMIT = 200;

/** The stars of a Person in a class. */
export const starsOf = Effect.fn("classroom.library.starsOf")(function* (
  classId: GenericId.GenericId<"classes">,
  personId: GenericId.GenericId<"tenantPeople">
) {
  return yield* (yield* DatabaseReader)
    .table(classroomStarsTable)
    .index("by_classId_and_personId", (query) =>
      query.eq("classId", classId).eq("personId", personId)
    )
    .take(STAR_LIMIT)
    .pipe(Effect.orDie);
});

/** The items and folders a Person starred in a class, as one set of IDs. */
export const starredBy = Effect.fn("classroom.library.starredBy")(function* (
  classId: GenericId.GenericId<"classes">,
  personId: GenericId.GenericId<"tenantPeople">
) {
  return HashSet.fromIterable(
    Arr.map(yield* starsOf(classId, personId), (star): string =>
      star.kind === "item" ? star.itemId : star.folderId
    )
  );
});
