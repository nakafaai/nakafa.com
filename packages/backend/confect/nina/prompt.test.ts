import { Ref } from "@confect/core";
import { saveMessage } from "@convex-dev/agent";
import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import { components } from "@repo/backend/confect/_generated/components";
import refs from "@repo/backend/confect/_generated/refs";
import { resolveNinaContext } from "@repo/backend/confect/nina/context";
import { makeBucket, stubBucket } from "@repo/backend/test/bucket";
import {
  args,
  cancel,
  contextFor,
  fixture,
  NOW,
  start,
} from "@repo/backend/test/nina/admission";
import { plainThreadIn, sealThreadIn } from "@repo/backend/test/nina/seal";
import { readMessageIn } from "@repo/backend/test/nina/sealed";
import {
  admission,
  attachment,
  save,
  uploadFixture,
} from "@repo/backend/test/nina/uploads";
import { Array as Arr } from "effect";

/** The fetch that R2 answers, stubbed once for the file. */
const fetcher = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetcher);
const bucket = makeBucket();

beforeEach(() => {
  fetcher.mockImplementation((input, init) => bucket.answer(input, init));
  stubBucket();
});

/** The signature of an address the server signed for the bucket. */
const SIGNED = /X-Amz-Signature=/u;

vi.mock("@repo/backend/confect/nina/context", () => ({
  resolveNinaContext: vi.fn(),
}));

describe("a retried Nina prompt", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    vi.mocked(resolveNinaContext).mockReturnValue(contextFor("home"));
  });
  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it("rejects retry without a stored conversation before committing a credit hold", async () => {
    const f = await fixture();
    await expect(
      f.owner.mutation(start, { ...args, input: { kind: "retry", order: 0 } })
    ).rejects.toMatchObject({ data: { code: "NINA_RETRY_UNAVAILABLE" } });
    expect(
      await f.t.query((ctx) => ctx.db.query("creditTransactions").collect())
    ).toEqual([]);
  });

  it("retries an owned Agent text prompt without optional file metadata", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    await f.t.mutation(async (ctx) => {
      const saved = await saveMessage(ctx, components.nina, {
        threadId: first.threadId,
        userId: f.identity.userId,
        prompt: "An owned text-only prompt.",
      });
      await ctx.db.patch("ninaTurns", first.turnId, {
        promptMessageId: saved.messageId,
      });
    });
    const retried = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, {
        ...args,
        chatId: first.chatId,
        requestId: "retry-text",
        input: { kind: "retry", order: first.order },
      })
    );
    expect(retried.prompt.text).toBe("An owned text-only prompt.");
  });

  it("retries a sealed prompt with the text it was asked with", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    await f.t.mutation(async (ctx) => {
      const saved = await saveMessage(ctx, components.nina, {
        threadId: first.threadId,
        userId: f.identity.userId,
        prompt: "An owned text-only prompt.",
      });
      await ctx.db.patch("ninaTurns", first.turnId, {
        promptMessageId: saved.messageId,
      });
    });
    await sealThreadIn(f.t, first.threadId, f.identity.userId);
    const retried = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, {
        ...args,
        chatId: first.chatId,
        requestId: "retry-sealed",
        input: { kind: "retry", order: first.order },
      })
    );
    expect(retried.prompt.text).toBe("An owned text-only prompt.");
  });

  it("retries a prompt the writers sealed with the text it was asked with", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    const retried = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, {
        ...args,
        chatId: first.chatId,
        requestId: "retry-written",
        input: { kind: "retry", order: first.order },
      })
    );
    expect(retried.prompt.text).toBe(args.input.prompt.text);
  });

  it("refuses to retry a turn whose prompt was removed, before it holds a credit", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    await f.t.mutation((ctx) =>
      ctx.runMutation(components.nina.messages.deleteByIds, {
        messageIds: [first.promptMessageId],
      })
    );
    const ledger = () =>
      f.t.query((ctx) => ctx.db.query("creditTransactions").collect());
    const held = await ledger();
    await expect(
      f.owner.mutation(start, {
        ...args,
        chatId: first.chatId,
        requestId: "retry-removed",
        input: { kind: "retry", order: first.order },
      })
    ).rejects.toMatchObject({ data: { code: "NINA_RETRY_UNAVAILABLE" } });
    expect(await ledger()).toEqual(held);
  });

  it("retries a prompt with its attachment the same from the writer's sealed row, a plain row and the seal in place", async () => {
    /** The retry of a prompt with an image, after its chat is written as `copy` says. */
    const retried = async (copy: "written" | "plain" | "sealed") => {
      const { t, owner, identity } = await uploadFixture();
      const uploadId = Ref.decodeReturnsSync(
        refs.public.nina.uploads.save,
        await owner.action(save, attachment)
      );
      const first = Ref.decodeReturnsSync(
        refs.public.nina.turns.start,
        await owner.mutation(start, {
          ...admission,
          input: {
            ...admission.input,
            prompt: { ...admission.input.prompt, uploadIds: [uploadId] },
          },
        })
      );
      await owner.mutation(cancel, { chatId: first.chatId });
      if (copy === "plain") {
        await plainThreadIn(t, first.threadId, identity.userId);
      }
      if (copy === "sealed") {
        await sealThreadIn(t, first.threadId, identity.userId);
      }
      const second = Ref.decodeReturnsSync(
        refs.public.nina.turns.start,
        await owner.mutation(start, {
          requestId: "retry",
          chatId: first.chatId,
          input: { kind: "retry", order: first.order },
        })
      );
      const retriedRow = await readMessageIn(
        t,
        identity.userId,
        second.promptMessageId
      );
      // Each variant uploads its own file, so only its address differs: it is a signed address of the bucket.
      return {
        fileIds: retriedRow?.fileIds ?? [],
        order: second.order,
        prompt: {
          ...second.prompt,
          files: Arr.map(second.prompt.files, (file) => ({
            ...file,
            url: SIGNED.test(file.url) ? "signed" : file.url,
          })),
        },
      };
    };
    const written = await retried("written");
    expect(await retried("plain")).toEqual(written);
    const resealed = await retried("sealed");
    expect(resealed).toEqual(written);
    expect(resealed.prompt.files).toEqual([
      expect.objectContaining({ type: "file", mediaType: "image/png" }),
    ]);
  });

  it("stores the turn that first asked the question on a retry, even a retry of a retry, and none for a new message", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    const retry = async (requestId: string, order: number) => {
      const receipt = Ref.decodeReturnsSync(
        refs.public.nina.turns.start,
        await f.owner.mutation(start, {
          ...args,
          chatId: first.chatId,
          requestId,
          input: { kind: "retry", order },
        })
      );
      await f.owner.mutation(cancel, { chatId: first.chatId });
      return receipt;
    };
    const second = await retry("retry-order", first.order);
    const third = await retry("retry-of-retry", second.order);
    const [original, ...retries] = await f.t.query((ctx) =>
      Promise.all(
        Arr.map([first, second, third], ({ turnId }) =>
          ctx.db.get("ninaTurns", turnId)
        )
      )
    );
    expect(original).not.toHaveProperty("retryOf");
    // A retry of a retry names the first asking, not the retry it came from.
    expect(Arr.map(retries, (turn) => turn?.retryOf)).toEqual([
      first.order,
      first.order,
    ]);
  });

  it("names the page a retry comes from when it is not the page the turn was asked on", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    vi.mocked(resolveNinaContext).mockClear();
    vi.mocked(resolveNinaContext).mockReturnValueOnce(contextFor("chat"));
    const page = { locale: "en", slug: "chat" };
    const retried = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, {
        ...args,
        chatId: first.chatId,
        requestId: "retry-elsewhere",
        input: { kind: "retry", order: first.order, page },
      })
    );
    expect(vi.mocked(resolveNinaContext)).toHaveBeenCalledOnce();
    expect(vi.mocked(resolveNinaContext)).toHaveBeenLastCalledWith(
      page,
      expect.objectContaining({ _id: f.identity.userId }),
      first.chatId
    );
    const [original, retry] = await f.t.query((ctx) =>
      Promise.all([
        ctx.db.get("ninaTurns", first.turnId),
        ctx.db.get("ninaTurns", retried.turnId),
      ])
    );
    expect(original?.page?.nina.learning.url).toBe(
      "https://nakafa.com/en/home"
    );
    expect(retry?.page?.nina.learning.url).toBe("https://nakafa.com/en/chat");
  });

  it.each([
    ["the page the turn was asked on", { locale: "en", slug: "/home/" }],
    ["no page", undefined],
  ] as const)(
    "keeps the context the turn was asked with when a retry comes from %s",
    async (_case, page) => {
      const f = await fixture();
      const first = Ref.decodeReturnsSync(
        refs.public.nina.turns.start,
        await f.owner.mutation(start, args)
      );
      await f.owner.mutation(cancel, { chatId: first.chatId });
      vi.mocked(resolveNinaContext).mockClear();
      const retried = Ref.decodeReturnsSync(
        refs.public.nina.turns.start,
        await f.owner.mutation(start, {
          ...args,
          chatId: first.chatId,
          requestId: "retry-here",
          input: {
            kind: "retry",
            order: first.order,
            ...(page ? { page } : {}),
          },
        })
      );
      expect(resolveNinaContext).not.toHaveBeenCalled();
      const [original, retry] = await f.t.query((ctx) =>
        Promise.all([
          ctx.db.get("ninaTurns", first.turnId),
          ctx.db.get("ninaTurns", retried.turnId),
        ])
      );
      expect(retry?.page).toEqual(original?.page);
      expect(retry?.user).toEqual(original?.user);
    }
  );

  it("retries a saved response without run context only after resolving the current page", async () => {
    const f = await fixture();
    const first = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, args)
    );
    await f.owner.mutation(cancel, { chatId: first.chatId });
    await f.t.mutation((ctx) =>
      ctx.db.patch("ninaTurns", first.turnId, {
        page: undefined,
        user: undefined,
      })
    );
    const retry = {
      ...args,
      chatId: first.chatId,
      requestId: "saved-prompt-retry",
      input: { kind: "retry", order: first.order },
    };
    await expect(f.owner.mutation(start, retry)).rejects.toMatchObject({
      data: { code: "NINA_RETRY_UNAVAILABLE" },
    });
    const retried = Ref.decodeReturnsSync(
      refs.public.nina.turns.start,
      await f.owner.mutation(start, {
        ...retry,
        input: { ...retry.input, page: args.input.page },
      })
    );
    expect(retried.prompt.text).toBe(args.input.prompt.text);
    expect(vi.mocked(resolveNinaContext)).toHaveBeenLastCalledWith(
      args.input.page,
      expect.objectContaining({ _id: f.identity.userId }),
      first.chatId
    );
  });
});
