import { describe, expect, it } from "@effect/vitest";
import {
  filamentForm,
  filamentStations,
  rodForm,
  rodStations,
} from "@repo/design-system/components/three/organism/rod";
import { Array as Arr } from "effect";

describe("rodStations", () => {
  it("runs from tip to tip with round poles and a straight side", () => {
    const stations = rodStations(2, 1);
    const first = Arr.getUnsafe(stations, 0);
    const last = Arr.getUnsafe(stations, stations.length - 1);
    const widest = Arr.reduce(stations, 0, (most, each) =>
      Math.max(most, each.wide)
    );

    expect(first.centre[0]).toBeCloseTo(-1);
    expect(first.wide).toBeCloseTo(0);
    expect(last.centre[0]).toBeCloseTo(1);
    expect(last.tall).toBeCloseTo(0);
    expect(widest).toBeCloseTo(0.5);
  });

  it("leaves no side on a cell as long as it is thick", () => {
    const stations = rodStations(1, 1);

    expect(Arr.getUnsafe(stations, 0).centre[0]).toBeCloseTo(-0.5);
    expect(Arr.getUnsafe(stations, 8).centre[0]).toBeCloseTo(0);
  });
});

describe("filamentStations", () => {
  const helix = { coil: 0.2, long: 7, pitch: 2.3, thick: 0.02 };

  it("leaves the hook straight, coils along -x and closes at its tip", () => {
    const stations = filamentStations(helix);
    const hook = Arr.getUnsafe(stations, 0);
    const tip = Arr.getUnsafe(stations, stations.length - 1);
    const middle = Arr.getUnsafe(stations, Math.floor(stations.length / 2));

    expect(Math.hypot(...hook.centre)).toBeCloseTo(0);
    expect(tip.centre[0]).toBeCloseTo(-7);
    expect(tip.wide).toBe(0);
    expect(Math.hypot(middle.centre[1], middle.centre[2])).toBeCloseTo(0.2);
    expect(middle.wide).toBeCloseTo(0.01);
  });

  it("turns left-handed: the coil winds positive about the way it runs", () => {
    const stations = filamentStations(helix);
    const at = (index: number) => Arr.getUnsafe(stations, index).centre;
    const [, y1, z1] = at(20);
    const [, y2, z2] = at(21);

    // Running along -x, a left-handed coil turns from +y toward +z.
    expect(y1 * z2 - z1 * y2).toBeGreaterThan(0);
  });

  it("keeps at least four sections on a filament shorter than its pitch", () => {
    expect(filamentStations({ ...helix, long: 0.5 })).toHaveLength(5);
  });
});

describe("rod forms", () => {
  it("lofts a coloured cell and a coloured filament", () => {
    const cell = rodForm({
      detail: 0.5,
      long: 2,
      paint: (_along, _around, color) => {
        color.setRGB(0, 0.5, 0.5);
      },
      seed: 3,
      thick: 1,
    });
    const filament = filamentForm({
      coil: 0.2,
      detail: 0.5,
      long: 7,
      paint: (_along, _around, color) => {
        color.setRGB(0.1, 0.1, 0.1);
      },
      pitch: 2.3,
      thick: 0.05,
    });

    expect(cell.position.length).toBeGreaterThan(0);
    expect(cell.color[1]).toBeCloseTo(0.5);
    expect(filament.index.length).toBeGreaterThan(0);
    expect(filament.color[0]).toBeCloseTo(0.1);
  });
});
