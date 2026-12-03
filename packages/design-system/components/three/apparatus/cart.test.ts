// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  beamState,
  CARD_START,
  PHOTOGATE,
  PHOTOGATE_JACK,
  TRACK,
  TROLLEY,
  trackRunDuration,
  trackScaleSheet,
  trackSnapshot,
  trolleyWheelAngle,
} from "@repo/design-system/components/three/apparatus/cart";
import { Array as Arr, Result } from "effect";

describe("dynamics track and photogate physics", () => {
  it("keeps physical clearances between deck, trolley, card, and photogate bridge", () => {
    const cardTop =
      TRACK.deckY +
      TROLLEY.clearance +
      TROLLEY.bodyHeight +
      0.008 +
      TROLLEY.cardHeight;
    expect(PHOTOGATE.beamY).toBeGreaterThan(
      TRACK.deckY + TROLLEY.clearance + TROLLEY.bodyHeight
    );
    expect(PHOTOGATE.beamY).toBeLessThan(cardTop);
    expect(PHOTOGATE.bridgeBottomY).toBeGreaterThan(cardTop);
    expect(PHOTOGATE.armZ).toBeGreaterThan(TRACK.width / 2);
    expect(PHOTOGATE_JACK[1]).toBe(PHOTOGATE.bridgeTopY);
  });

  it("rotates wheels proportionally to displacement without slip", () => {
    expect(trolleyWheelAngle(0)).toBeCloseTo(0, 12);
    expect(trolleyWheelAngle(2 * Math.PI * TROLLEY.wheelRadius)).toBeCloseTo(
      -2 * Math.PI,
      12
    );
  });

  it("stops the optical beam on the card face while cut and spans full aperture otherwise", () => {
    const clear = beamState(0.1, 0.25);
    expect(clear.cut).toBe(false);
    expect(clear.endZ).toBe(PHOTOGATE.receiverLensZ);
    expect(clear.midZ).toBeCloseTo(0, 12);

    const cut = beamState(0.25, 0.25);
    expect(cut.cut).toBe(true);
    expect(cut.endZ).toBe(-TROLLEY.cardThickness / 2);
    expect(cut.length).toBeLessThan(clear.length);
  });

  it("tracks idle, counting, cutting, and latched timer phases across a run", () => {
    const input = { distance: 0.6, firstGate: 0.25, runOut: 0.2, speed: 0.48 };
    const duration = trackRunDuration(input);

    const before = trackSnapshot({ ...input, time: 0 });
    expect(before.cardX).toBeCloseTo(CARD_START, 12);
    expect(before.running).toBe(false);
    expect(before.elapsed).toBe(0);
    expect(before.firstBeam.cut).toBe(false);

    const atFirst = trackSnapshot({
      ...input,
      time: (input.firstGate - CARD_START) / input.speed,
    });
    expect(atFirst.firstBeam.cut).toBe(true);
    expect(atFirst.running).toBe(true);

    const mid = trackSnapshot({
      ...input,
      time: (input.firstGate + 0.3 - CARD_START) / input.speed,
    });
    expect(mid.running).toBe(true);
    expect(mid.elapsed).toBeCloseTo(0.3 / input.speed, 9);
    expect(mid.firstBeam.cut).toBe(false);
    expect(mid.secondBeam.cut).toBe(false);

    const atSecond = trackSnapshot({
      ...input,
      time: (input.firstGate + input.distance - CARD_START) / input.speed,
    });
    expect(atSecond.secondBeam.cut).toBe(true);
    expect(atSecond.running).toBe(false);
    expect(atSecond.elapsed).toBeCloseTo(1.25, 9);

    const after = trackSnapshot({ ...input, time: duration + 1 });
    expect(after.cardX).toBeCloseTo(
      input.firstGate + input.distance + input.runOut,
      12
    );
    expect(after.running).toBe(false);
    expect(after.elapsed).toBe(1.25);
  });

  it("generates an engraved metric scale sheet along the track flank", () => {
    const sheet = trackScaleSheet(TRACK.length, "#fff", (value, digits) =>
      value.toFixed(digits)
    );
    const texts = Arr.filterMap(sheet.marks, (mark) =>
      mark.kind === "text" ? Result.succeed(mark.text) : Result.failVoid
    );
    expect(sheet.width).toBe(TRACK.length);
    expect(texts).not.toContain("0.0");
    expect(texts).toContain("0.2");
    expect(texts).toContain("0.6");
    expect(texts).toContain("1.6");
  });
});
