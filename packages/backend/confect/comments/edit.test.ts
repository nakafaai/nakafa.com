// convex-test imports a function's module on the first call, inside that test's 5 s, and the cold graph
// takes longer. Importing them here loads them while the file is collected, so no test pays it.
import "@repo/backend/convex/comments/mutations";
import { describe, expect, it } from "@effect/vitest";
import { TEXT_REFUSAL_MESSAGE } from "@repo/backend/confect/comments/text";
import {
  createConvexTestWithAuth,
  seedAuthenticatedUser,
} from "@repo/backend/confect/test.helpers";
import { api } from "@repo/backend/convex/_generated/api";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Array as Arr } from "effect";

const now = Date.UTC(2026, 8, 1);

/** An author and a reader, both signed in, with the clients that act as each of them. */
async function createLearners() {
  const t = createConvexTestWithAuth();
  const [author, reader] = await t.mutation(async (ctx) =>
    Promise.all([
      seedAuthenticatedUser(ctx, { now, suffix: "edit-author" }),
      seedAuthenticatedUser(ctx, { now, suffix: "edit-reader" }),
    ])
  );
  return {
    t,
    author: {
      session: t.withIdentity({ subject: author.sessionId }),
      userId: author.userId,
    },
    reader: {
      session: t.withIdentity({ subject: reader.sessionId }),
      userId: reader.userId,
    },
  };
}

describe("the edit of a learner's own comment", () => {
  it("edits the text of one's own comment, marks when, and refuses another learner's or an empty text", async () => {
    const { t, author, reader } = await createLearners();
    const commentId = await author.session.mutation(
      api.comments.mutations.addComment,
      { uploads: [], slug: "articles/edit", text: "First words" }
    );
    const stored = () => t.query((ctx) => ctx.db.get("comments", commentId));
    await author.session.mutation(api.comments.mutations.editComment, {
      commentId,
      keep: [],
      text: "First words",
      uploads: [],
    });
    expect((await stored())?.editedAt).toBeUndefined();
    await author.session.mutation(api.comments.mutations.editComment, {
      commentId,
      keep: [],
      text: "  Better **words**  ",
      uploads: [],
    });
    expect(await stored()).toMatchObject({
      editedAt: expect.any(Number),
      text: "Better **words**",
    });
    await expect(
      reader.session.mutation(api.comments.mutations.editComment, {
        commentId,
        keep: [],
        text: "Not mine",
        uploads: [],
      })
    ).rejects.toMatchObject({ data: { code: "FORBIDDEN" } });
    await expect(
      author.session.mutation(api.comments.mutations.editComment, {
        commentId,
        keep: [],
        text: " ",
        uploads: [],
      })
    ).rejects.toMatchObject({
      data: { code: "POST_TEXT_EMPTY", message: TEXT_REFUSAL_MESSAGE },
    });
  });

  it("edits the photos of one's own comment: keeps the chosen ones in order, adds new ones after them, and deletes the files of the rest", async () => {
    const { t, author } = await createLearners();
    const upload = (name: string) =>
      t.mutation(async (ctx) => {
        const fileId = await ctx.db.insert("bucketFiles", {
          byteSize: 10,
          contentType: "image/png",
          createdAt: now,
          objectKey: `files/accounts/${name}`,
          state: "stored",
        });
        const uploadId = await ctx.db.insert("commentUploads", {
          createdAt: now,
          fileId,
          height: 10,
          userId: author.userId,
          width: 10,
        });
        return { fileId, uploadId };
      });
    const first = await upload("first");
    const second = await upload("second");
    const commentId = await author.session.mutation(
      api.comments.mutations.addComment,
      {
        slug: "articles/photos",
        text: "",
        uploads: [first.uploadId, second.uploadId],
      }
    );
    const stored = () => t.query((ctx) => ctx.db.get("comments", commentId));
    const files = () =>
      t.query(async (ctx) =>
        Arr.map(await ctx.db.query("bucketFiles").collect(), (file) => file._id)
      );
    const third = await upload("third");
    const edit = (keep: number[], uploads: Id<"commentUploads">[]) =>
      author.session.mutation(api.comments.mutations.editComment, {
        commentId,
        keep,
        text: "",
        uploads,
      });

    await edit([0, 1], []);
    expect((await stored())?.editedAt).toBeUndefined();
    await expect(edit([2], [])).rejects.toMatchObject({
      data: { code: "COMMENT_UPLOAD_GONE" },
    });
    await expect(edit([], [])).rejects.toMatchObject({
      data: { code: "POST_TEXT_EMPTY" },
    });
    const crowded = await Promise.all([
      upload("fourth"),
      upload("fifth"),
      upload("sixth"),
    ]);
    await expect(
      author.session.mutation(api.comments.mutations.editComment, {
        commentId,
        keep: [0, 1],
        text: "",
        uploads: Arr.map(crowded, (photo) => photo.uploadId),
      })
    ).rejects.toMatchObject({ data: { code: "COMMENT_PHOTO_LIMIT" } });

    await edit([1], [third.uploadId]);
    expect(await stored()).toMatchObject({
      editedAt: expect.any(Number),
      photos: [
        expect.objectContaining({ fileId: second.fileId }),
        expect.objectContaining({ fileId: third.fileId }),
      ],
    });
    const left = await files();
    expect(left).not.toContain(first.fileId);
    expect(left).toEqual(expect.arrayContaining([second.fileId, third.fileId]));
    expect(
      await t.query((ctx) => ctx.db.get("commentUploads", third.uploadId))
    ).toBeNull();

    await author.session.mutation(api.comments.mutations.editComment, {
      commentId,
      keep: [],
      text: "Words now",
      uploads: [],
    });
    const plain = await stored();
    expect(plain?.text).toBe("Words now");
    expect(plain?.photos).toBeUndefined();
    expect(await files()).not.toContain(second.fileId);
  });
});
