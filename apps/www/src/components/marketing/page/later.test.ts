// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { homeSections } from "@/components/marketing/about/later";
import { openMarketingClosing } from "@/components/marketing/page/later";
import { schoolSections } from "@/components/marketing/school/later";

const openLaterCodeMock = vi.hoisted(() =>
  vi.fn(() => Promise.resolve(undefined))
);

vi.mock("@/components/marketing/shared/code", () => ({
  laterCode: (load: unknown) => ({ load }),
  openLaterCode: openLaterCodeMock,
}));

describe("marketing page closing loader", () => {
  it("opens the consumer closing band for consumer pages", async () => {
    openLaterCodeMock.mockClear();
    await openMarketingClosing("consumer");
    expect(openLaterCodeMock).toHaveBeenCalledWith(homeSections.closing);
  });

  it("opens the School closing band for School pages", async () => {
    openLaterCodeMock.mockClear();
    await openMarketingClosing("school");
    expect(openLaterCodeMock).toHaveBeenCalledWith(schoolSections.closing);
  });
});
