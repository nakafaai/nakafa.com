import { Array as Arr } from "effect";

/**
 * A cutaway teaching model of a household fixed-dome biogas digester at
 * 1 : 20, in metres of the model: a brick dome buried in a block of soil,
 * the slurry of dung and water in its lower part and the biogas gathered
 * under its crown, a feed pipe from an inlet tank on the left, an outlet
 * to a displacement pit on the right, and a gas pipe up to a kitchen stove.
 * The block stands on a base board whose top is y = 0, and the model is cut
 * through the dome's middle on the side toward +z (the cut face is z = 0).
 */

/** The block of soil: its ends along x, how far back it runs, and the height of the ground's surface. */
export const BLOCK = { back: 0.26, left: -0.4, right: 0.42, top: 0.3 } as const;

/** The dome's inside: its radius, the height of its floor and of its springing, where the wall starts to curve. */
export const DOME = { floor: 0.03, radius: 0.15, spring: 0.08 } as const;

/** The brick wall's thickness. */
export const BRICK = 0.014;

/** Where the slurry's surface stands inside the dome. */
export const SLURRY = DOME.spring + 0.02;

/** Points round a quarter turn of the dome's crown. */
const STEPS = 14;

/** The radius of the dome's inside at `height`, or 0 above its crown and below its floor. */
export function boreAt(height: number) {
  if (height < DOME.floor || height > DOME.spring + DOME.radius) {
    return 0;
  }
  if (height <= DOME.spring) {
    return DOME.radius;
  }
  const rise = height - DOME.spring;
  return Math.sqrt(Math.max(DOME.radius * DOME.radius - rise * rise, 0));
}

/** The dome's outline turned on its axis, from the floor's middle out and up to the crown, `out` past its inside. */
export function domeOutline(out: number) {
  const radius = DOME.radius + out;
  const crown = Arr.makeBy(STEPS + 1, (step) => {
    const lean = (step / STEPS) * (Math.PI / 2);
    return [
      step === STEPS ? 0 : Math.cos(lean) * radius,
      DOME.spring + Math.sin(lean) * radius,
    ] as const;
  });
  return [[0, DOME.floor - out], [radius, DOME.floor - out], ...crown] as const;
}

/** The slurry's body, from the dome's floor to its surface, as radius and height. */
export function slurryOutline() {
  return [
    [0, DOME.floor],
    [DOME.radius - 0.001, DOME.floor],
    [DOME.radius - 0.001, DOME.spring],
    [boreAt(SLURRY) - 0.001, SLURRY],
    [0, SLURRY],
  ] as const;
}

/** How deep the slurry stands over the dome's floor. */
export const SLURRY_DEPTH = SLURRY - DOME.floor;

/** The stove in the kitchen over the digester's right side: its middle along x and how far back it stands. */
export const STOVE = { back: -0.05, x: 0.27 } as const;

/**
 * The gas pipe, in the plane of the cut: from the crown straight up through
 * the soil, along over the yard clear of the outlet pit, across to the
 * stove, then down into its side.
 */
export const GAS_PIPE = {
  bend: 0.012,
  kind: "route",
  points: [
    [0, DOME.spring + DOME.radius + BRICK, 0],
    [0, BLOCK.top + 0.045, 0],
    [STOVE.x - 0.06, BLOCK.top + 0.045, 0],
    [STOVE.x - 0.06, BLOCK.top + 0.045, STOVE.back],
    [STOVE.x - 0.06, BLOCK.top + 0.037, STOVE.back],
    [STOVE.x - 0.034, BLOCK.top + 0.037, STOVE.back],
  ],
} as const;

/** The inlet on the left, where the day's dung goes in, and the outlet pit on the right: their middles along x. */
export const INLET = BLOCK.left + 0.08;
export const OUTLET = DOME.radius + 0.05;

/** The feed pipe, in the plane of the cut, from under the inlet down into the slurry. */
export const FEED_PIPE = [
  [INLET, BLOCK.top - 0.012, 0],
  [-DOME.radius - 0.002, DOME.floor + 0.03, 0],
] as const;

/** The outlet, in the plane of the cut, from the slurry up under the outlet pit. */
export const OUTLET_PIPE = [
  [DOME.radius + 0.002, DOME.floor + 0.03, 0],
  [OUTLET, BLOCK.top - 0.012, 0],
] as const;
