import { describe, expect, it } from "@effect/vitest";
import { Id } from "@repo/backend/confect/_generated/id";
import classroom from "@repo/backend/confect/_generated/refs/classroom";
import { TenantSlug } from "@repo/backend/confect/tenancy/slug";
import { MascotCode } from "@repo/mascot/code";
import { Array as Arr, Option, Schema } from "effect";
import type { ForumMessage } from "@/components/tenant/classes/forum/optimistic";
import {
  archiveThreadUpdate,
  editUpdate,
  hideUpdate,
  markUpdate,
  openUpdate,
  replyUpdate,
  restoreThreadUpdate,
  sendUpdate,
} from "@/components/tenant/classes/forum/optimistic";

const slug = Schema.decodeSync(TenantSlug)("sekolah");
const classId = Schema.decodeUnknownSync(Id("classes"))("class-1");
const channelOf = Schema.decodeUnknownSync(Id("classroomChannels"));
const messageOf = Schema.decodeUnknownSync(Id("classroomMessages"));
const personOf = Schema.decodeUnknownSync(Id("tenantPeople"));
const mascot = Schema.decodeSync(MascotCode)("cat.0.243e66.right.open");
const author = { id: personOf("p-1"), mascot, name: "Rina", nina: false };
const raka = { ...author, id: personOf("p-9"), name: "Raka", photo: null };
const general = channelOf("general");
const topic = channelOf("topic");

/** A message of the channel, written by the viewer. */
const message = (id: string, text: string): ForumMessage => ({
  attachments: [],
  author: { ...author, photo: null },
  clientKey: `key-${id}-0000`,
  createdAt: 1,
  discussion: null,
  editedAt: null,
  mentions: [],
  id: messageOf(id),
  mine: true,
  poll: null,
  text,
});

/** The arguments of one page of a channel's messages. */
const pageArgs = (channelId: typeof general, cursor: string | null) => ({
  channelId,
  classId,
  paginationOpts: { cursor, numItems: 30 },
  slug,
});

/** A loaded, single-page query result as the local store holds it. */
const loaded = <A, T>(args: A, page: T[], isDone = true) => ({
  args,
  value: Option.some({ isDone, page }),
});

/** A store that holds the given pages, each with its arguments, and records what is written. */
const storeOf = (pages: unknown[]) => {
  const getAllQueries = vi.fn();
  getAllQueries.mockReturnValue(pages);
  const setQuery = vi.fn();
  return {
    localStore: { getAllQueries, getQuery: vi.fn(), setQuery },
    setQuery,
  };
};

describe("sendUpdate", () => {
  it("shows a sent message first in the newest page of its own channel only", () => {
    const old = message("old", "Halo");
    const sent = message("sent", "Tugas dikumpulkan Jumat.");
    const { localStore, setQuery } = storeOf([
      loaded(pageArgs(general, null), [old], false),
      loaded(pageArgs(general, "older"), []),
      loaded(pageArgs(topic, null), []),
      { args: pageArgs(general, null), value: Option.none() },
    ]);

    sendUpdate(sent)(localStore, {
      attachments: [],
      channelId: general,
      classId,
      clientKey: "client-key-1",
      mentions: [],
      poll: null,
      slug,
      text: sent.text ?? "",
    });

    expect(setQuery).toHaveBeenCalledTimes(1);
    expect(setQuery).toHaveBeenCalledWith(
      classroom.forum.messages.page,
      pageArgs(general, null),
      Option.some({ isDone: false, page: [sent, old] })
    );
  });
});

describe("editUpdate and hideUpdate", () => {
  it("change the one message in the page that holds it, and leave other pages alone", () => {
    const first = message("first", "Halo");
    const second = message("second", "Apa kabar?");
    const pages = [
      loaded(pageArgs(general, null), [first, second], false),
      loaded(pageArgs(general, "older"), [message("x", "Lama")]),
      { args: pageArgs(general, null), value: Option.none() },
    ];
    const edited = storeOf(pages);
    editUpdate(5000)(edited.localStore, {
      classId,
      messageId: first.id,
      slug,
      text: "Halo semua",
    });
    expect(edited.setQuery).toHaveBeenCalledTimes(1);
    expect(edited.setQuery).toHaveBeenCalledWith(
      classroom.forum.messages.page,
      pageArgs(general, null),
      Option.some({
        isDone: false,
        page: [{ ...first, editedAt: 5000, text: "Halo semua" }, second],
      })
    );

    const hidden = storeOf(pages);
    hideUpdate(hidden.localStore, { classId, messageId: second.id, slug });
    expect(hidden.setQuery).toHaveBeenCalledWith(
      classroom.forum.messages.page,
      pageArgs(general, null),
      Option.some({ isDone: false, page: [first, { ...second, text: null }] })
    );
  });
});

/** A store that holds the given queries of each reference, as pairs, and records what is written. */
const storeByRef = (queries: readonly (readonly [unknown, unknown[]])[]) => {
  const getAllQueries = vi.fn();
  getAllQueries.mockImplementation((ref: unknown) =>
    Option.getOrElse(
      Option.map(
        Arr.findFirst(queries, ([key]) => key === ref),
        ([, rows]) => rows
      ),
      () => []
    )
  );
  const setQuery = vi.fn();
  return {
    localStore: { getAllQueries, getQuery: vi.fn(), setQuery },
    setQuery,
  };
};

/** The summary of discussion `number`, with `replies` replies, the newest at `lastReplyAt`. */
const summary = (
  number: number,
  replies: number,
  lastReplyAt: number | null
) => ({
  lastReplyAt,
  number,
  repliers: [raka],
  replies,
  title: `Diskusi ${number}`,
  unread: true,
});

/** A message that opens discussion `number`. */
const opening = (id: string, number: number): ForumMessage => ({
  ...message(id, "Pembuka"),
  discussion: summary(number, 1, 10),
});

/** The arguments of one page of a discussion's replies. */
const repliesArgs = (number: number, cursor: string | null) => ({
  classId,
  number,
  paginationOpts: { cursor, numItems: 30 },
  slug,
});

/** One discussion as its own page shows it. */
const thread = (number: number) => ({
  channelId: general,
  discussion: summary(number, 1, 10),
  id: Schema.decodeUnknownSync(Id("classroomThreads"))(`thread-${number}`),
  opening: opening(`opening-${number}`, number),
});

describe("openUpdate", () => {
  it("shows the message that opens a discussion first in the newest page of its channel", () => {
    const old = message("old", "Halo");
    const opened = opening("opened", 1);
    const { localStore, setQuery } = storeOf([
      loaded(pageArgs(general, null), [old]),
    ]);

    openUpdate(opened)(localStore, {
      channelId: general,
      classId,
      clientKey: "client-key-2",
      mentions: [],
      slug,
      text: "Pembuka",
      title: "Diskusi 1",
    });

    expect(setQuery).toHaveBeenCalledWith(
      classroom.forum.messages.page,
      pageArgs(general, null),
      Option.some({ isDone: true, page: [opened, old] })
    );
  });
});

describe("replyUpdate", () => {
  it("shows a reply in its own discussion and counts it wherever the discussion shows", () => {
    const sent = { ...message("reply", "Balasan"), createdAt: 50 };
    const other = opening("other", 2);
    const own = opening("own", 1);
    const plain = message("plain", "Biasa");
    const { localStore, setQuery } = storeByRef([
      [
        classroom.forum.threads.replies,
        [
          loaded(repliesArgs(1, null), []),
          loaded(repliesArgs(1, "older"), []),
          loaded(repliesArgs(2, null), []),
          { args: repliesArgs(1, null), value: Option.none() },
        ],
      ],
      [
        classroom.forum.threads.get,
        [
          {
            args: { classId, number: 1, slug },
            value: Option.some(thread(1)),
          },
          {
            args: { classId, number: 2, slug },
            value: Option.some(thread(2)),
          },
          { args: { classId, number: 1, slug }, value: Option.none() },
        ],
      ],
      [
        classroom.forum.messages.page,
        [
          loaded(pageArgs(general, null), [plain, own, other]),
          loaded(pageArgs(topic, null), [plain]),
          { args: pageArgs(general, null), value: Option.none() },
        ],
      ],
    ]);

    replyUpdate(sent)(localStore, {
      attachments: [],
      classId,
      clientKey: "client-key-3",
      mentions: [],
      number: 1,
      slug,
      text: "Balasan",
    });

    const repliers = [sent.author, raka];
    const counted = { ...summary(1, 2, 50), repliers, unread: false };
    expect(setQuery.mock.calls).toEqual([
      [
        classroom.forum.threads.replies,
        repliesArgs(1, null),
        Option.some({ isDone: true, page: [sent] }),
      ],
      [
        classroom.forum.threads.get,
        { classId, number: 1, slug },
        Option.some({ ...thread(1), discussion: counted }),
      ],
      [
        classroom.forum.messages.page,
        pageArgs(general, null),
        Option.some({
          isDone: true,
          page: [plain, { ...own, discussion: counted }, other],
        }),
      ],
    ]);
  });
});

describe("markUpdate", () => {
  it("moves the read mark of the channel forward and clears its unread dot", () => {
    const place = { _tag: "channel" as const, channelId: general };
    const elsewhere = { _tag: "channel" as const, channelId: topic };
    const channel = (id: typeof general, unread: boolean) => ({
      id,
      kind: "topic" as const,
      name: "Kanal",
      unread,
    });
    const { localStore, setQuery } = storeByRef([
      [
        classroom.forum.reads.get,
        [
          { args: { classId, place, slug }, value: Option.some({ at: 100 }) },
          { args: { classId, place, slug }, value: Option.some({ at: 900 }) },
          {
            args: { classId, place, slug },
            value: Option.some({ at: null }),
          },
          {
            args: { classId, place: elsewhere, slug },
            value: Option.some({ at: 1 }),
          },
          { args: { classId, place, slug }, value: Option.none() },
        ],
      ],
      [
        classroom.forum.channels.list,
        [
          {
            args: { classId, slug },
            value: Option.some({
              isDone: true,
              page: [channel(general, true), channel(topic, true)],
            }),
          },
          {
            args: { classId, slug },
            value: Option.some({
              isDone: true,
              page: [channel(topic, true)],
            }),
          },
          { args: { classId, slug }, value: Option.none() },
        ],
      ],
    ]);

    markUpdate(localStore, { at: 500, classId, place, slug });

    expect(setQuery.mock.calls).toEqual([
      [
        classroom.forum.reads.get,
        { classId, place, slug },
        Option.some({ at: 500 }),
      ],
      [
        classroom.forum.reads.get,
        { classId, place, slug },
        Option.some({ at: 900 }),
      ],
      [
        classroom.forum.reads.get,
        { classId, place, slug },
        Option.some({ at: 500 }),
      ],
      [
        classroom.forum.channels.list,
        { classId, slug },
        Option.some({
          isDone: true,
          page: [channel(general, false), channel(topic, true)],
        }),
      ],
    ]);
  });

  it("clears the unread dot of a discussion only up to its newest reply", () => {
    const own = opening("own", 1);
    const { localStore, setQuery } = storeByRef([
      [
        classroom.forum.messages.page,
        [
          {
            args: pageArgs(general, null),
            value: Option.some({ isDone: true, page: [own] }),
          },
        ],
      ],
    ]);
    const place = { _tag: "discussion" as const, number: 1 };

    markUpdate(localStore, { at: 5, classId, place, slug });
    markUpdate(localStore, { at: 10, classId, place, slug });

    expect(setQuery.mock.calls).toEqual([
      [
        classroom.forum.messages.page,
        pageArgs(general, null),
        Option.some({ isDone: true, page: [own] }),
      ],
      [
        classroom.forum.messages.page,
        pageArgs(general, null),
        Option.some({
          isDone: true,
          page: [
            { ...own, discussion: { ...summary(1, 1, 10), unread: false } },
          ],
        }),
      ],
    ]);
  });
});

describe("archiveThreadUpdate and restoreThreadUpdate", () => {
  it("move a discussion between active and archived lists without touching other pages or classes", () => {
    const row = (number: number, archived = false) => ({
      archived,
      channelId: general,
      discussion: {
        lastReplyAt: null,
        number,
        replies: 0,
        title: `Bab ${number}`,
        unread: false,
      },
    });
    const listArgs = (
      archived: boolean,
      cursor: string | null = null,
      owner = classId
    ) => ({
      ...(archived ? { archived: true } : {}),
      classId: owner,
      paginationOpts: { cursor, numItems: 20 },
      slug,
    });
    const active = listArgs(false);
    const archived = listArgs(true);
    const older = listArgs(true, "older");
    const other = listArgs(
      false,
      null,
      Schema.decodeUnknownSync(Id("classes"))("class-2")
    );
    const written = (args: typeof active, rows: ReturnType<typeof row>[]) => [
      classroom.forum.threads.list,
      args,
      Option.some({ isDone: true, page: rows }),
    ];

    const run = (
      update: typeof archiveThreadUpdate,
      number: number,
      entries: unknown[]
    ) => {
      const store = storeOf(entries);
      update(store.localStore, { classId, number, slug });
      return store.setQuery.mock.calls;
    };

    expect([
      run(archiveThreadUpdate, 1, [
        loaded(active, [row(2), row(1)]),
        loaded(archived, []),
        loaded(older, []),
        loaded(other, [row(1)]),
        { args: active, value: Option.none() },
      ]),
      run(restoreThreadUpdate, 2, [
        loaded(archived, [row(2, true), row(1, true)]),
        loaded(active, [row(3)]),
      ]),
      run(archiveThreadUpdate, 1, [
        loaded(active, [row(1)]),
        loaded(archived, [row(1, true)]),
      ]),
      run(archiveThreadUpdate, 9, [
        loaded(active, [row(2)]),
        loaded(archived, []),
      ]),
    ]).toEqual([
      [written(active, [row(2)]), written(archived, [row(1, true)])],
      [written(archived, [row(1, true)]), written(active, [row(2), row(3)])],
      [written(active, [])],
      [],
    ]);
  });
});
