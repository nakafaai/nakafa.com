import type {
  Mark,
  Sheet,
} from "@repo/design-system/components/three/print/sheet";
import { words } from "@repo/design-system/components/three/print/sheet";
import { Array as Arr, Schema } from "effect";

/**
 * An ISO 4788 borosilicate graduated measuring cylinder: flared foot resting
 * on y = 0, uniform cylindrical bore whose cross-section matches the exact
 * volume-height relation, concave water meniscus, pouring spout, and fired
 * enamel graduations every 1 mL / 5 mL / 10 mL. Every length is in metres
 * and every volume in millilitres.
 */

/** Specification of a graduated measuring cylinder. */
const CylinderSpecSchema = Schema.Struct({
  /** Nominal capacity at the top graduation mark, in millilitres. */
  capacity: Schema.Finite,
  /** Inner bore radius, in metres. */
  radius: Schema.Finite,
});
type CylinderSpec = typeof CylinderSpecSchema.Type;

/** One [radius, height] point of a turned outline, in metres. */
type OutlinePoint = readonly [number, number];

/** Cubic metres per millilitre (1 mL = 1e-6 m^3). */
const ML_TO_M3 = 1e-6;

/** Structural dimensions of the borosilicate wall, foot and meniscus, in metres. */
export const CYLINDER = {
  /** Thickness of the solid glass bottom slab above y = 0. */
  base: 0.008,
  /** Small radial clearance between liquid and inner glass wall to prevent z-fighting. */
  clearance: 0.000_18,
  /** Flared rim headroom above the full-capacity graduation mark. */
  headroom: 0.024,
  /** Height water climbs the clean glass wall above its flat central level. */
  meniscusRise: 0.0018,
  /** Number of profile steps smoothing the concave meniscus curve. */
  meniscusSteps: 8,
  /** Thickness of the cylindrical borosilicate wall. */
  wall: 0.002,
} as const;

/** Cross-sectional area of the cylinder's inner bore, in square metres. */
export function cylinderArea(radius: number) {
  return Math.PI * radius * radius;
}

/**
 * Outer geometry of a measuring cylinder standing on y = 0: its flared glass
 * foot, straight outer body, flared pouring lip, total height, and outer
 * radius along the graduated bore.
 */
export function cylinderGlass(spec: CylinderSpec) {
  const outer = spec.radius + CYLINDER.wall;
  const foot = outer * 1.95;
  const scaleHeight = (spec.capacity * ML_TO_M3) / cylinderArea(spec.radius);
  const height = CYLINDER.base + scaleHeight + CYLINDER.headroom;
  const flare = 0.003;

  const outline: readonly OutlinePoint[] = [
    [0, 0],
    [foot, 0],
    [foot, 0.0045],
    [outer * 1.18, 0.0085],
    [outer, 0.015],
    [outer, height - flare],
    [outer + 0.0014, height],
  ];

  return {
    base: CYLINDER.base,
    foot,
    height,
    outer,
    outline,
    scaleHeight,
    wall: CYLINDER.wall,
  };
}

/**
 * Exact height above y = 0 of the flat bottom of the meniscus when the
 * cylinder holds `volume` millilitres, clamped to `[0, capacity]`.
 */
export function cylinderLevel(spec: CylinderSpec, volume: number) {
  const clamped = Math.min(spec.capacity, Math.max(0, volume));
  return CYLINDER.base + (clamped * ML_TO_M3) / cylinderArea(spec.radius);
}

/**
 * Turned outline of the liquid column holding `volume` millilitres: rests on
 * the glass floor at `CYLINDER.base`, follows the inner bore up to the wall,
 * climbs into a realistic parabolic concave meniscus, and sits flat at the
 * exact `cylinderLevel` on the cylinder's axis.
 */
export function cylinderLiquid(
  spec: CylinderSpec,
  volume: number
): readonly OutlinePoint[] {
  const level = cylinderLevel(spec, volume);
  const bore = Math.max(0.001, spec.radius - CYLINDER.clearance);
  const reach = Math.min(0.0055, bore * 0.55);

  return [
    [0, CYLINDER.base],
    [bore, CYLINDER.base],
    ...Arr.makeBy(CYLINDER.meniscusSteps + 1, (step): OutlinePoint => {
      const share = step / CYLINDER.meniscusSteps;
      return [
        bore - share * reach,
        level + CYLINDER.meniscusRise * (1 - share) ** 2,
      ];
    }),
    [0, level],
  ];
}

/**
 * Fired-enamel graduation sheet wrapped over a quarter-circumference of the
 * outer glass wall: 1 mL fine ticks, 5 mL medium ticks, 10 mL numbered major
 * ticks, and the nominal capacity header. Ticks originate at the left edge of
 * the sleeve so placing the sleeve at `rotation={[0, -Math.PI / 4, 0]}` puts
 * every tick origin directly on the -x silhouette wall while numerals face +z.
 *
 * @param spec - Cylinder capacity and inner bore radius
 * @param ink - Fired enamel colour
 * @param format - Locale-aware number formatter
 */
export function cylinderScale(
  spec: CylinderSpec,
  ink: string,
  format: (value: number, digits: number) => string
) {
  const glass = cylinderGlass(spec);
  const bottom = CYLINDER.base;
  const top = bottom + glass.scaleHeight;
  const middle = (bottom + top) / 2;
  const margin = 0.01;
  const width = (Math.PI / 2) * glass.outer;
  const left = -width / 2;
  const majorTick = width * 0.34;
  const mediumTick = width * 0.24;
  const minorTick = width * 0.16;
  const fontSize = Math.min(0.0044, glass.scaleHeight / 28);
  const stroke = 0.000_36;

  const tickLength = (volume: number) => {
    if (volume % 10 === 0) {
      return majorTick;
    }
    return volume % 5 === 0 ? mediumTick : minorTick;
  };

  const marks: readonly Mark[] = [
    ...Arr.flatMap(
      Arr.range(0, Math.round(spec.capacity)),
      (volume): readonly Mark[] => {
        const y = cylinderLevel(spec, volume) - middle;
        const isMajor = volume % 10 === 0;
        const length = tickLength(volume);
        const line: Mark = {
          from: [left, y],
          ink,
          kind: "line",
          to: [left + length, y],
          width: isMajor ? stroke * 1.25 : stroke,
        };
        if (!isMajor || volume === 0) {
          return [line];
        }
        return [
          line,
          words({
            align: "start",
            at: [left + majorTick + 0.0014, y],
            ink,
            size: fontSize,
            text: format(volume, 0),
            weight: 700,
          }),
        ];
      }
    ),
    words({
      align: "start",
      at: [left + 0.001, top - middle + fontSize * 1.4],
      ink,
      size: fontSize * 0.92,
      text: `${format(spec.capacity, 0)} mL`,
      weight: 700,
    }),
  ];

  const sheet: Sheet = {
    height: glass.scaleHeight + margin * 2,
    marks,
    width,
  };

  return {
    middle,
    radius: glass.outer,
    sheet,
  };
}
