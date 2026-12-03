import type {
  Mark,
  Sheet,
} from "@repo/design-system/components/three/print/sheet";
import { words } from "@repo/design-system/components/three/print/sheet";
import { Array as Arr } from "effect";

/**
 * Pure geometry and kinematics for a laboratory aluminium dynamics track, a
 * four-wheel trolley carrying a vertical interrupt card, and two optical
 * photogates astride the track. Every length is in metres and every time in
 * seconds.
 */

/** Dimensions of the anodised-aluminium dynamics track standing on y = 0, in metres. */
export const TRACK = {
  deckY: 0.048,
  footHeight: 0.012,
  length: 1.7,
  topWidth: 0.094,
  width: 0.114,
} as const;

/** Dimensions of the laboratory dynamics trolley and its vertical interrupt card, in metres. */
export const TROLLEY = {
  axleOffset: 0.052,
  bodyHeight: 0.042,
  bodyLength: 0.16,
  bodyWidth: 0.082,
  cardHeight: 0.076,
  cardThickness: 0.004,
  cardWidth: 0.018,
  clearance: 0.01,
  wheelRadius: 0.014,
  wheelTrack: 0.032,
} as const;

/** Dimensions of the U-frame optical photogate straddling the track, in metres. */
export const PHOTOGATE = {
  armDepth: 0.018,
  armWidth: 0.022,
  armZ: 0.066,
  beamY: 0.146,
  bridgeBottomY: 0.198,
  bridgeTopY: 0.214,
  emitterLensZ: -0.057,
  receiverLensZ: 0.057,
} as const;

/** Where the 4 mm signal lead plugs into the top of a photogate's emitter arm. */
export const PHOTOGATE_JACK = [
  0,
  PHOTOGATE.bridgeTopY,
  -PHOTOGATE.armZ,
] as const;

/** Starting x coordinate of the interrupt card along the track, in metres. */
export const CARD_START = 0.08;

/** No-slip rolling rotation angle around Z for a trolley wheel at coordinate `x` metres. */
export function trolleyWheelAngle(x: number) {
  return -x / TROLLEY.wheelRadius;
}

/**
 * Optical state of one photogate beam at `gateX` while the interrupt card's
 * centre is at `cardX`. When the opaque card intercepts the beam, the beam
 * stops physically at the card's emitter-facing side (`-cardThickness / 2`)
 * instead of passing through the card.
 */
export function beamState(cardX: number, gateX: number) {
  const cut = Math.abs(cardX - gateX) <= TROLLEY.cardWidth / 2;
  const startZ = PHOTOGATE.emitterLensZ;
  const endZ = cut ? -TROLLEY.cardThickness / 2 : PHOTOGATE.receiverLensZ;
  const length = endZ - startZ;
  return {
    cut,
    endZ,
    length,
    midZ: (startZ + endZ) / 2,
  };
}

/**
 * Total run duration in seconds for a trolley starting at `CARD_START` and
 * rolling at constant `speed` through `firstGate`, `firstGate + distance`, and
 * `runOut` metres past the second gate.
 */
export function trackRunDuration({
  distance,
  firstGate,
  runOut,
  speed,
}: {
  readonly distance: number;
  readonly firstGate: number;
  readonly runOut: number;
  readonly speed: number;
}) {
  return (firstGate + distance + runOut - CARD_START) / speed;
}

/**
 * Instantaneous kinematics and photogate timer state at simulation time `time`:
 * interrupt-card position, both beams' physical cut states, live/latched timer
 * reading in seconds (to millisecond resolution once latched), and whether the
 * timer is actively counting.
 */
export function trackSnapshot({
  distance,
  firstGate,
  runOut,
  speed,
  time,
}: {
  readonly distance: number;
  readonly firstGate: number;
  readonly runOut: number;
  readonly speed: number;
  readonly time: number;
}) {
  const duration = trackRunDuration({ distance, firstGate, runOut, speed });
  const clamped = Math.max(0, Math.min(time, duration));
  const cardX = CARD_START + speed * clamped;
  const secondGate = firstGate + distance;
  const tStart = (firstGate - CARD_START) / speed;
  const tStop = (secondGate - CARD_START) / speed;
  const running = clamped >= tStart && clamped < tStop;
  const latched = Math.round((distance / speed) * 1000) / 1000;
  let elapsed = 0;
  if (clamped >= tStop) {
    elapsed = latched;
  } else if (clamped >= tStart) {
    elapsed = clamped - tStart;
  }
  return {
    cardX,
    duration,
    elapsed,
    firstBeam: beamState(cardX, firstGate),
    running,
    secondBeam: beamState(cardX, secondGate),
  };
}

/** Height of one graduation tick on the dynamics track flank, in metres. */
function trackTickHeight(index: number) {
  if (index % 4 === 0) {
    return 0.0085;
  }
  return index % 2 === 0 ? 0.006 : 0.004;
}

/**
 * Engraved metric scale sheet printed along the sloped front flank of the
 * dynamics track: ticks every 5 cm and numerals every 20 cm in metres
 * (`0.0`, `0.2`, ..., `1.6`).
 */
export function trackScaleSheet(
  length: number,
  ink: string,
  format: (value: number, digits: number) => string
): Sheet {
  const height = 0.026;
  const steps = Math.floor(length / 0.05);
  const marks: Mark[] = Arr.flatMap(Arr.range(0, steps), (index) => {
    const metres = index * 0.05;
    const x = metres - length / 2;
    const major = index % 4 === 0;
    const tickHeight = trackTickHeight(index);
    const tick: Mark = {
      from: [x, height / 2],
      ink,
      kind: "line",
      to: [x, height / 2 - tickHeight],
      width: major ? 0.0022 : 0.0014,
    };
    if (!major || metres < 0.15 || metres > length - 0.04) {
      return [tick];
    }
    return [
      tick,
      words({
        at: [x, -0.004],
        ink,
        size: 0.0095,
        text: format(metres, 1),
        weight: 600,
      }),
    ];
  });
  return { height, marks, width: length };
}
