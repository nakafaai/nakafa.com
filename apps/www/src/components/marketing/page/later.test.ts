// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { openMarketingClosing } from "@/components/marketing/page/later";

const { home, opened, school } = vi.hoisted(() => ({
  home: { closing: { id: "home-closing" } },
  opened: vi.fn<(code: unknown) => Promise<void>>(() => Promise.resolve()),
  school: { closing: { id: "school-closing" } },
}));

vi.mock("@/components/marketing/about/later", () => ({
  homeSections: home,
}));

vi.mock("@/components/marketing/school/later", () => ({
  schoolSections: school,
}));

vi.mock("@/components/marketing/shared/code", () => ({
  openLaterCode: (code: unknown) => opened(code),
}));

describe("marketing page closing loader", () => {
  beforeEach(() => {
    opened.mockClear();
  });

  it("opens the consumer closing band for consumer pages", async () => {
    await openMarketingClosing("consumer");
    expect(opened).toHaveBeenCalledExactlyOnceWith(home.closing);
  });

  it("opens the School closing band for School pages", async () => {
    await openMarketingClosing("school");
    expect(opened).toHaveBeenCalledExactlyOnceWith(school.closing);
  });
});
