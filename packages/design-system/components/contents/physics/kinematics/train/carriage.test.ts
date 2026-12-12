import { describe, expect, it } from "@effect/vitest";
import {
  carriagePlace,
  PITCH,
  passengerPlace,
  passengerVelocity,
  stationSlide,
  trainVelocity,
} from "@repo/design-system/components/contents/physics/kinematics/train/carriage";

describe("passengerVelocity", () => {
  it("adds the walk to the train's velocity for the platform observer", () => {
    expect(passengerVelocity(20, 1.5, "forward", "platform")).toBe(21.5);
    expect(passengerVelocity(20, 1.5, "backward", "platform")).toBe(18.5);
  });

  it("is the walk alone for a seated passenger", () => {
    expect(passengerVelocity(20, 1.5, "forward", "train")).toBe(1.5);
    expect(passengerVelocity(20, 1.5, "backward", "train")).toBe(-1.5);
  });
});

describe("trainVelocity", () => {
  it("is zero for someone riding it", () => {
    expect(trainVelocity(20, "train")).toBe(0);
    expect(trainVelocity(20, "platform")).toBe(20);
  });
});

describe("carriagePlace", () => {
  it("runs the carriage past the platform and starts over three carriages on", () => {
    expect(carriagePlace("platform", 20, 0)).toBe(-1.5 * PITCH);
    expect(carriagePlace("platform", 20, 1)).toBeCloseTo(20 - 1.5 * PITCH);
    expect(carriagePlace("platform", 20, 4)).toBeCloseTo(
      80 - 3 * PITCH - 1.5 * PITCH
    );
  });

  it("keeps the carriage still for a seated observer", () => {
    expect(carriagePlace("train", 20, 2)).toBe(0);
  });
});

describe("passengerPlace", () => {
  it("walks forward from the back or back from the front, 16 m at a time", () => {
    expect(passengerPlace("forward", 1.5, 0)).toBe(-8);
    expect(passengerPlace("forward", 1.5, 2)).toBe(-5);
    expect(passengerPlace("backward", 1.5, 2)).toBe(5);
    expect(passengerPlace("forward", 1.5, 12)).toBeCloseTo(-6);
  });
});

describe("stationSlide", () => {
  it("slides the platform back by up to one bay for a seated observer", () => {
    expect(stationSlide("train", 20, 8, 0.1)).toBeCloseTo(-2);
    expect(stationSlide("train", 20, 8, 0.4)).toBeCloseTo(0);
    expect(stationSlide("platform", 20, 8, 0.1)).toBe(0);
  });
});
