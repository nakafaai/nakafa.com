import { Array as Arr } from "effect";

/**
 * A rig that catches what a burning fuel gives off, at its real size in
 * metres on a floor at y = 0: a steel fire dish on three legs, a glass hood
 * over it, a steel duct from the hood's neck up, across and down, held on two
 * posts, and a hose from the duct into the neck of a gas bag on the floor.
 * The bag holds carbon dioxide, heavier than air, so it rests on the floor
 * and swells upward as it fills.
 */

/** The fire dish: where it stands along x, its radius and how high its rim is. */
export const DISH = { at: -0.62, radius: 0.15, rim: 0.3 } as const;

/** The dish's outside, from its floor's middle out to the rim, as radius and height. */
export const DISH_OUTLINE = [
  [0, DISH.rim - 0.07],
  [0.1, DISH.rim - 0.066],
  [0.135, DISH.rim - 0.035],
  [DISH.radius, DISH.rim],
] as const;

/** The steel's thickness in the dish. */
export const DISH_WALL = 0.004;

/** Where the fuel lies: the dish's floor, inside its wall. */
export const FUEL_FLOOR = DISH.rim - 0.066 + DISH_WALL;

/** The glass hood's mouth and neck: their radii and heights. */
export const HOOD = {
  mouth: 0.21,
  neck: 0.04,
  throat: 0.84,
  top: 0.88,
  under: 0.6,
} as const;

/** The glass's thickness in the hood. */
const GLASS = 0.005;

/** The hood's glass as one closed outline: up its outside to the neck and back down its inside. */
export const HOOD_OUTLINE = [
  [HOOD.mouth, HOOD.under],
  [HOOD.neck, HOOD.throat],
  [HOOD.neck, HOOD.top],
  [HOOD.neck - GLASS, HOOD.top],
  [HOOD.neck - GLASS, HOOD.throat],
  [HOOD.mouth - GLASS, HOOD.under],
] as const;

/** Where the bag rests along x, clear of the hood at its fullest. */
export const BAG_AT = 0.48;

/** How high the duct runs across, and how far down it reaches toward the bag. */
export const DUCT = { across: 2.02, drop: 1.86, radius: 0.034 } as const;

/** The duct's line from the hood's neck up, across and down over the bag. */
export const DUCT_PATH = {
  bend: 0.12,
  kind: "route",
  points: [
    [DISH.at, HOOD.top - 0.02, 0],
    [DISH.at, DUCT.across, 0],
    [BAG_AT, DUCT.across, 0],
    [BAG_AT, DUCT.drop, 0],
  ],
} as const;

/** How far behind the rig the posts that hold the duct stand. */
const POST_BACK = { bag: -0.9, dish: -0.5 } as const;

/** The posts' radius. */
export const POST_RADIUS = 0.02;

/** How high a post's arm runs forward: resting on the duct's top. */
const POST_TOP = DUCT.across + DUCT.radius + POST_RADIUS;

/** The two posts that hold the duct: up from the floor behind it, then forward to clamp it. */
export const POSTS = Arr.map(
  [
    [DISH.at, POST_BACK.dish],
    [BAG_AT, POST_BACK.bag],
  ] as const,
  ([x, z]) =>
    ({
      bend: 0.08,
      kind: "route",
      points: [
        [x, 0.01, z],
        [x, POST_TOP, z],
        [x, POST_TOP, 0],
      ],
    }) as const
);

/** The gas cylinder that feeds a gas burner, standing on the floor behind the dish. */
export const CYLINDER = {
  at: [DISH.at, 0, -0.27],
  radius: 0.085,
  tall: 0.4,
} as const;

/** The cylinder's outline, from its foot up over its shoulder to the valve's seat. */
export const CYLINDER_OUTLINE = [
  [0, 0],
  [CYLINDER.radius - 0.004, 0],
  [CYLINDER.radius, 0.004],
  [CYLINDER.radius, CYLINDER.tall - 0.06],
  [CYLINDER.radius * 0.7, CYLINDER.tall - 0.015],
  [0.022, CYLINDER.tall],
  [0.012, CYLINDER.tall + 0.04],
  [0, CYLINDER.tall + 0.04],
] as const;

/** The hose from the cylinder's valve over the dish's rim down to the burner on its floor. */
export const GAS_HOSE = {
  bend: 0.05,
  kind: "route",
  points: [
    [CYLINDER.at[0], CYLINDER.tall + 0.04, CYLINDER.at[2]],
    [CYLINDER.at[0], DISH.rim + 0.16, CYLINDER.at[2]],
    [DISH.at, DISH.rim + 0.03, -0.1],
    [DISH.at, FUEL_FLOOR + 0.01, -0.03],
    [DISH.at, FUEL_FLOOR + 0.01, 0],
  ],
} as const;

/** The smallest the bag is drawn, as a share of its full radius, so its neck still fits the hose. */
export const BAG_LEAST = 0.22;

/** Points round half a turn of the bag, from its foot to its neck. */
const STEPS = 28;

/** The bag's neck: its radius and how tall it stands, as shares of the bag's radius. */
const NECK = { radius: 0.09, tall: 0.07 } as const;

/** The radius of a round bag holding `volume` cubic metres. */
export function bagRadius(volume: number) {
  return Math.cbrt((3 * Math.max(volume, 0)) / (4 * Math.PI));
}

/** How high the neck of a bag of `radius` resting on the floor stands. */
export function neckOf(radius: number) {
  return radius * (2 + NECK.tall);
}

/**
 * The outline of a bag of radius 1 resting on the floor, turned on its axis:
 * a sphere from its foot round to where its neck leaves it, and the neck up
 * to its mouth. Scale it by the bag's radius.
 */
export function bagOutline() {
  const shoulder = Math.asin(NECK.radius);
  const sphere = Arr.makeBy(STEPS + 1, (step) => {
    const lean = (step / STEPS) * (Math.PI - shoulder);
    return [Math.sin(lean), 1 - Math.cos(lean)] as const;
  });
  return [
    ...sphere,
    [NECK.radius, 2 + NECK.tall],
    [NECK.radius * 0.6, 2 + NECK.tall],
  ] as const;
}
