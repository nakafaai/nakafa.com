import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import {
  createConvexTestWithAuth,
  seedAuthenticatedUser,
} from "@repo/backend/confect/test.helpers";
import { api } from "@repo/backend/convex/_generated/api";
import {
  insertContentViewMaterial as insertMaterial,
  makeMaterialViewArgs,
  CONTENT_VIEW_NOW as NOW,
  readContentViewState as readViewState,
  seedMaterialViewer,
} from "@repo/backend/test/content/view";
import { Array as Arr, Option } from "effect";

describe("contents/views/viewer", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("links an anonymous view to the user who signs in on that device", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "viewer")
    );
    await t.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    vi.setSystemTime(NOW + 1000);

    const result = await t
      .withIdentity({ subject: identity.sessionId })
      .mutation(
        api.contents.mutations.views.recordContentView,
        makeMaterialViewArgs("device-1")
      );

    const state = await readViewState(t);

    expect(result).toEqual({
      alreadyViewed: true,
      isNewView: false,
      success: true,
    });
    expect(state.views).toHaveLength(1);
    expect(state.views[0]).toMatchObject({
      lastViewedAt: NOW + 1000,
      userId: identity.userId,
    });
    expect(state.recents).toMatchObject([
      {
        content_id: identity.contentId,
        contextKey: "canonical",
        lastViewedAt: NOW + 1000,
        userId: identity.userId,
      },
    ]);
  });

  it("keeps view ownership separate for different signed-in users on one device", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation(async (ctx) => {
      const material = await insertMaterial(ctx);
      const firstUser = await seedAuthenticatedUser(ctx, {
        now: NOW,
        suffix: "shared-device-first",
      });
      const secondUser = await seedAuthenticatedUser(ctx, {
        now: NOW,
        suffix: "shared-device-second",
      });

      return { contentId: material.contentId, firstUser, secondUser };
    });
    const firstSignedIn = t.withIdentity({
      subject: identity.firstUser.sessionId,
    });
    const secondSignedIn = t.withIdentity({
      subject: identity.secondUser.sessionId,
    });

    await firstSignedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("shared-device")
    );

    // The first user views again half a second later, which moves the view's
    // last time: Convex runs each mutation after the commits before it.
    vi.setSystemTime(NOW + 500);
    await expect(
      firstSignedIn.mutation(
        api.contents.mutations.views.recordContentView,
        makeMaterialViewArgs("shared-device")
      )
    ).resolves.toMatchObject({ alreadyViewed: true, isNewView: false });
    vi.setSystemTime(NOW + 1000);

    const result = await secondSignedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("shared-device")
    );

    const state = await readViewState(t);

    expect(result).toEqual({
      alreadyViewed: false,
      isNewView: true,
      success: true,
    });
    expect(state.views).toHaveLength(2);
    expect(state.views).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          deviceId: "shared-device",
          lastViewedAt: NOW + 500,
          userId: identity.firstUser.userId,
        }),
        expect.objectContaining({
          deviceId: "shared-device",
          lastViewedAt: NOW + 1000,
          userId: identity.secondUser.userId,
        }),
      ])
    );
    expect(state.recents).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          content_id: identity.contentId,
          lastViewedAt: NOW + 500,
          userId: identity.firstUser.userId,
        }),
        expect.objectContaining({
          content_id: identity.contentId,
          lastViewedAt: NOW + 1000,
          userId: identity.secondUser.userId,
        }),
      ])
    );
    // The events count the views but name no account.
    expect(state.contentViewEvents).toHaveLength(3);
    for (const event of state.contentViewEvents) {
      expect(event.args[0]).not.toHaveProperty("distinctId");
    }
  });

  it("records signed-in user views per device", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "cross-device-viewer")
    );
    const signedIn = t.withIdentity({ subject: identity.sessionId });

    await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    vi.setSystemTime(NOW + 1000);

    const result = await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-2")
    );

    const state = await readViewState(t);

    expect(result).toEqual({
      alreadyViewed: false,
      isNewView: true,
      success: true,
    });
    expect(state.views).toHaveLength(2);
    expect(state.views).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          deviceId: "device-1",
          lastViewedAt: NOW,
          userId: identity.userId,
        }),
        expect.objectContaining({
          deviceId: "device-2",
          lastViewedAt: NOW + 1000,
          userId: identity.userId,
        }),
      ])
    );
    expect(state.recents).toMatchObject([
      {
        content_id: identity.contentId,
        contextKey: "canonical",
        lastViewedAt: NOW + 1000,
        userId: identity.userId,
      },
    ]);
  });

  it("treats a signed-out same-device repeat as deduped without mutating ownership", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "signed-out-repeat")
    );
    const signedIn = t.withIdentity({ subject: identity.sessionId });

    await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    vi.setSystemTime(NOW + 1000);

    const result = await t.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    const state = await readViewState(t);

    expect(result).toEqual({
      alreadyViewed: true,
      isNewView: false,
      success: true,
    });
    expect(state.views).toHaveLength(1);
    expect(state.views[0]).toMatchObject({
      lastViewedAt: NOW,
      userId: identity.userId,
    });
    expect(state.contentViewEvents).toHaveLength(1);
  });

  it("keeps a signed-out repeat on another device as already viewed", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "cross-device-sign-out")
    );
    const signedIn = t.withIdentity({ subject: identity.sessionId });

    await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    vi.setSystemTime(NOW + 1000);

    await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-2")
    );

    vi.setSystemTime(NOW + 2000);

    const result = await t.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-2")
    );

    const state = await readViewState(t);

    expect(result).toEqual({
      alreadyViewed: true,
      isNewView: false,
      success: true,
    });
    expect(state.views).toHaveLength(2);
    expect(state.views).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          deviceId: "device-1",
          lastViewedAt: NOW,
          userId: identity.userId,
        }),
        expect.objectContaining({
          deviceId: "device-2",
          lastViewedAt: NOW + 1000,
          userId: identity.userId,
        }),
      ])
    );
    expect(state.recents).toMatchObject([
      {
        content_id: identity.contentId,
        contextKey: "canonical",
        lastViewedAt: NOW + 1000,
        userId: identity.userId,
      },
    ]);
    expect(state.contentViewEvents).toHaveLength(2);
  });

  it("keeps an account view without a device apart from anonymous device rows", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "account-only")
    );
    const signedIn = t.withIdentity({ subject: identity.sessionId });
    await t.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    vi.setSystemTime(NOW + 1000);
    await expect(
      signedIn.mutation(
        api.contents.mutations.views.recordContentView,
        makeMaterialViewArgs()
      )
    ).resolves.toEqual({
      alreadyViewed: false,
      isNewView: true,
      success: true,
    });

    vi.setSystemTime(NOW + 2000);
    await expect(
      signedIn.mutation(
        api.contents.mutations.views.recordContentView,
        makeMaterialViewArgs()
      )
    ).resolves.toEqual({
      alreadyViewed: true,
      isNewView: false,
      success: true,
    });

    const state = await readViewState(t);
    const deviceView = Option.getOrUndefined(
      Arr.findFirst(state.views, (view) => view.deviceId === "device-1")
    );
    const accountView = Option.getOrUndefined(
      Arr.findFirst(state.views, (view) => view.userId === identity.userId)
    );
    expect(state.views).toHaveLength(2);
    expect(deviceView).not.toHaveProperty("userId");
    expect(accountView).not.toHaveProperty("deviceId");
    expect(accountView).toMatchObject({
      firstViewedAt: NOW + 1000,
      lastViewedAt: NOW + 2000,
    });
    expect(state.recents).toMatchObject([
      { lastViewedAt: NOW + 2000, userId: identity.userId },
    ]);
  });

  it("adds a consented device row beside the account view", async () => {
    const t = createConvexTestWithAuth();
    const identity = await t.mutation((ctx) =>
      seedMaterialViewer(ctx, "later-consent")
    );
    const signedIn = t.withIdentity({ subject: identity.sessionId });
    await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs()
    );

    vi.setSystemTime(NOW + 1000);
    const result = await signedIn.mutation(
      api.contents.mutations.views.recordContentView,
      makeMaterialViewArgs("device-1")
    );

    const state = await readViewState(t);
    expect(result).toEqual({
      alreadyViewed: false,
      isNewView: true,
      success: true,
    });
    expect(state.views).toHaveLength(2);
    expect(
      Option.getOrUndefined(
        Arr.findFirst(state.views, (view) => view.deviceId === undefined)
      )
    ).toMatchObject({ lastViewedAt: NOW, userId: identity.userId });
    expect(
      Option.getOrUndefined(
        Arr.findFirst(state.views, (view) => view.deviceId === "device-1")
      )
    ).toMatchObject({ lastViewedAt: NOW + 1000, userId: identity.userId });
  });
});
