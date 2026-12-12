import { faces } from "@repo/design-system/components/three/organism/budget";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type {
  Loft,
  Station,
} from "@repo/design-system/components/three/organism/loft";
import { loftBody } from "@repo/design-system/components/three/organism/loft";
import { Array as Arr } from "effect";

/** How many sections round each pole of a rod, from its tip to where its side begins. */
const POLE_STEPS = 8;

/** How many sections a filament has in each turn of its helix. */
const TURN_STEPS = 14;

/**
 * The sections of a rod-shaped cell, a bacillus, lying along x about the
 * origin: a cylinder between two hemispherical poles, `long` from tip to tip
 * and `thick` across, as Escherichia coli is about 2 µm by 1 µm.
 */
export function rodStations(long: number, thick: number): readonly Station[] {
  const radius = thick / 2;
  const side = Math.max(0, long / 2 - radius);
  const pole = (sign: -1 | 1) =>
    Arr.makeBy(POLE_STEPS + 1, (step): Station => {
      const angle = (step / POLE_STEPS) * (Math.PI / 2);
      return {
        centre: [sign * (side + radius * Math.cos(angle)), 0, 0],
        tall: radius * Math.sin(angle),
        wide: radius * Math.sin(angle),
      };
    });
  return [...pole(-1), ...Arr.reverse(pole(1))];
}

/**
 * The sections of one flagellar filament: a left-handed helix that leaves its
 * hook at the origin and runs `long` along -x, its helix `pitch` long and
 * `coil` in radius, the filament itself `thick` across. It opens from nearly
 * straight at the hook, as a real filament does, and closes to a rounded
 * tip. Escherichia coli's normal form has a pitch of about 2.3 µm and a coil
 * radius of about 0.2 µm on a filament about 20 nm thick.
 */
export function filamentStations(filament: {
  readonly coil: number;
  readonly long: number;
  readonly pitch: number;
  readonly thick: number;
}): readonly Station[] {
  const steps = Math.max(
    4,
    Math.ceil((filament.long / filament.pitch) * TURN_STEPS)
  );
  return Arr.makeBy(steps + 1, (step): Station => {
    const out = step / steps;
    const run = out * filament.long;
    const open = Math.min(1, run / (filament.pitch * 0.5));
    const angle = (run / filament.pitch) * 2 * Math.PI;
    const tip = step === steps ? 0 : 1;
    return {
      centre: [
        -run,
        filament.coil * open * Math.cos(angle),
        filament.coil * open * Math.sin(angle),
      ],
      tall: (filament.thick / 2) * tip,
      wide: (filament.thick / 2) * tip,
    };
  });
}

/**
 * A rod-shaped cell as one living surface: its envelope swells and dents a
 * little, as no cell is a perfect capsule, and `paint` colours it.
 */
export function rodForm(rod: {
  readonly detail: number;
  readonly long: number;
  readonly paint: Loft["paint"];
  readonly seed: number;
  readonly thick: number;
}): Form {
  return loftBody({
    along: faces(96, rod.detail),
    around: faces(48, rod.detail),
    belly: 0,
    lump: 0.05,
    paint: rod.paint,
    relief: () => 0,
    seed: rod.seed,
    square: 2,
    stations: rodStations(rod.long, rod.thick),
    up: [0, 1, 0],
  });
}

/** One flagellar filament as a smooth tube along its helix, coloured by `paint`. */
export function filamentForm(filament: {
  readonly coil: number;
  readonly detail: number;
  readonly long: number;
  readonly paint: Loft["paint"];
  readonly pitch: number;
  readonly thick: number;
}): Form {
  const stations = filamentStations(filament);
  return loftBody({
    along: faces(stations.length * 4, filament.detail),
    around: faces(10, filament.detail),
    belly: 0,
    lump: 0,
    paint: filament.paint,
    relief: () => 0,
    seed: 1,
    square: 2,
    stations,
    up: [0, 1, 0],
  });
}
