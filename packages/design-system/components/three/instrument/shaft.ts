import {
  hexagonRadius,
  stationsBetween,
} from "@repo/design-system/components/three/instrument/radial";
import { Array as Arr } from "effect";

/**
 * Real proportions of a standard wooden hexagonal pencil, in metres.
 * Across opposite flats it measures 7.4 mm (`flats = 0.0037 m`), resting
 * squarely on one flat at y = 0.
 */
export const PENCIL = {
  /** Sharpened cedar wood + graphite cone length, from shoulder to tip. */
  cone: 0.022,
  /** Rubber eraser length protruding from the ferrule. */
  eraser: 0.008,
  /** Crimped aluminium ferrule length gripping the eraser and barrel. */
  ferrule: 0.013,
  /** Half the distance across two opposite hexagonal flats. */
  flats: 0.0037,
  /** Exposed graphite core length at the tip of the sharpened cone. */
  lead: 0.0065,
  /** Outer radius of the metal ferrule, slightly proud of the wooden flats. */
  ferruleRadius: 0.004_05,
  /** Radius of the rubber eraser seated inside the ferrule. */
  eraserRadius: 0.0036,
} as const;

/** A single [radius, along] point of a turned pencil part. */
type ProfilePoint = readonly [number, number];

/**
 * Exact longitudinal intervals along +x (from eraser end `0` to graphite tip
 * `length`), plus turned profiles for the eraser, crimped ferrule, wood cone
 * and graphite point, and faceted stations for the hexagonal painted shaft.
 *
 * @param length - Total length of the pencil from eraser end to graphite tip, in metres
 */
export function pencilParts(length: number) {
  const safe = Math.max(length, PENCIL.eraser + PENCIL.ferrule + PENCIL.cone);
  const ferruleStart = PENCIL.eraser;
  const bodyStart = ferruleStart + PENCIL.ferrule;
  const coneStart = safe - PENCIL.cone;
  const leadStart = safe - PENCIL.lead;
  const cornerRadius = PENCIL.flats / Math.cos(Math.PI / 6);
  const leadRadius = cornerRadius * (PENCIL.lead / PENCIL.cone);

  const eraserProfile: readonly ProfilePoint[] = [
    [0, 0],
    [PENCIL.eraserRadius * 0.72, 0.0005],
    [PENCIL.eraserRadius, 0.0018],
    [PENCIL.eraserRadius, PENCIL.eraser + 0.0006],
    [0, PENCIL.eraser + 0.0006],
  ];

  // Three subtle circumferential crimp grooves along the metal ferrule.
  const grooves = [0.003, 0.0065, 0.01];
  const ferruleProfile: readonly ProfilePoint[] = [
    [0, 0],
    [PENCIL.ferruleRadius, 0],
    ...Arr.flatMap(grooves, (at): readonly ProfilePoint[] => [
      [PENCIL.ferruleRadius, at - 0.0007],
      [PENCIL.ferruleRadius - 0.000_32, at],
      [PENCIL.ferruleRadius, at + 0.0007],
    ]),
    [PENCIL.ferruleRadius, PENCIL.ferrule],
    [0, PENCIL.ferrule],
  ];

  const woodProfile: readonly ProfilePoint[] = [
    [0, 0],
    [cornerRadius * 0.96, 0],
    [leadRadius, PENCIL.cone - PENCIL.lead],
    [0, PENCIL.cone - PENCIL.lead],
  ];

  const leadProfile: readonly ProfilePoint[] = [
    [0, 0],
    [leadRadius, 0],
    [0.000_25, PENCIL.lead - 0.0003],
    [0, PENCIL.lead],
  ];

  const bodyLength = coneStart - bodyStart;
  const shoulder = Math.min(0.0002, bodyLength / 4);
  const bodyStations =
    bodyLength > 1e-4
      ? [
          bodyStart,
          ...stationsBetween(
            bodyStart + shoulder,
            coneStart - shoulder,
            Math.max(0.04, bodyLength / 3)
          ),
          coneStart,
        ]
      : [bodyStart, coneStart];

  return {
    bodyEnd: coneStart,
    bodyStart,
    bodyStations,
    coneStart,
    eraserProfile,
    ferruleProfile,
    ferruleStart,
    leadProfile,
    leadStart,
    length: safe,
    woodProfile,
  };
}

/**
 * Radius of the pencil's hexagonal lacquered body at position `along` and
 * angle `angle`, closing cleanly at both ends.
 */
export function pencilBodyRadius(
  bodyStart: number,
  bodyEnd: number
): (along: number, angle: number) => number {
  return (along, angle) => {
    if (along <= bodyStart + 1e-6 || along >= bodyEnd - 1e-6) {
      return 0;
    }
    return hexagonRadius(PENCIL.flats, angle + Math.PI / 6);
  };
}
