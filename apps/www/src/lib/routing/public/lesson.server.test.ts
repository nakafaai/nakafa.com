// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { readLessonRedirect } from "@/lib/routing/public/lesson.server";

const assets = vi.hoisted(() => ({
  fetch: vi.fn<(request: Request) => Promise<Response>>(),
}));

vi.mock("cloudflare:workers", () => ({
  /** The deployed Worker's assets binding. */
  env: { ASSETS: assets },
}));

/**
 * The lesson maps of one release: the diode and transistor lesson of every
 * locale moved to the electron lesson of that same locale.
 */
const MAPS: Record<string, Record<string, string>> = {
  "/_moved/lesson/de.json": {
    "faecher/physik/elektronik/elektronen-dioden-und-transistoren":
      "faecher/physik/elektronik/gluehemission-und-kathodenstrahlen",
  },
  "/_moved/lesson/en.json": {
    "subjects/physics/electronics/electrons-diodes-and-transistors":
      "subjects/physics/electronics/thermionic-emission-and-cathode-rays",
  },
  "/_moved/lesson/id.json": {
    "materi/fisika/elektronika/elektron-dioda-dan-transistor":
      "materi/fisika/elektronika/emisi-termionik-dan-sinar-katode",
  },
  "/_moved/lesson/ms.json": {
    "subjek/fizik/elektronik/elektron-diod-dan-transistor":
      "subjek/fizik/elektronik/pancaran-termion-dan-sinar-katod",
  },
};

/** The asset paths the Worker read, in order. */
const readMaps = () =>
  assets.fetch.mock.calls.map(([request]) => new URL(request.url).pathname);

beforeEach(() => {
  assets.fetch.mockReset();
  assets.fetch.mockImplementation((request) =>
    Promise.resolve(Response.json(MAPS[new URL(request.url).pathname] ?? {}))
  );
});

describe("readLessonRedirect", () => {
  it.effect.each([
    {
      destination:
        "/en/subjects/physics/electronics/thermionic-emission-and-cathode-rays",
      pathname:
        "/en/subjects/physics/electronics/electrons-diodes-and-transistors",
    },
    {
      destination:
        "/id/materi/fisika/elektronika/emisi-termionik-dan-sinar-katode",
      pathname: "/id/materi/fisika/elektronika/elektron-dioda-dan-transistor",
    },
    {
      destination:
        "/de/faecher/physik/elektronik/gluehemission-und-kathodenstrahlen",
      pathname:
        "/de/faecher/physik/elektronik/elektronen-dioden-und-transistoren",
    },
    {
      destination:
        "/ms/subjek/fizik/elektronik/pancaran-termion-dan-sinar-katod",
      pathname: "/ms/subjek/fizik/elektronik/elektron-diod-dan-transistor",
    },
  ])("moves $pathname to its successor for good", ({ destination, pathname }) =>
    Effect.gen(function* () {
      expect(yield* readLessonRedirect(pathname)).toEqual({
        destination,
        status: 308,
      });
      expect(readMaps()).toEqual([
        `/_moved/lesson/${pathname.split("/")[1]}.json`,
      ]);
    })
  );

  it.effect("never moves a former path of one locale into another locale", () =>
    Effect.gen(function* () {
      // Another locale's former path under this locale's namespace: only this locale's map is read, and it does not name it.
      expect(
        yield* readLessonRedirect(
          "/de/faecher/physik/elektronik/elektron-diod-dan-transistor"
        )
      ).toBeNull();
      expect(readMaps()).toEqual(["/_moved/lesson/de.json"]);

      // Another locale's whole former path behind this locale: its namespace is not this locale's, so no map is read.
      for (const pathname of [
        "/de/subjects/physics/electronics/electrons-diodes-and-transistors",
        "/en/materi/fisika/elektronika/elektron-dioda-dan-transistor",
        "/ms/materi/fisika/elektronika/elektron-dioda-dan-transistor",
      ]) {
        expect(yield* readLessonRedirect(pathname)).toBeNull();
      }
      expect(readMaps()).toEqual(["/_moved/lesson/de.json"]);
    })
  );

  it.effect("reads no map for an address that names no lesson", () =>
    Effect.gen(function* () {
      for (const pathname of [
        "/en/subjects/physics/electronics",
        "/en/subjects/physics/electronics/electron/extra",
        "/xx/subjects/physics/electronics/electron",
        "/en/articles/politics/kim-plus/empty",
      ]) {
        expect(yield* readLessonRedirect(pathname)).toBeNull();
      }
      expect(assets.fetch).not.toHaveBeenCalled();
    })
  );
});
