import {
  fade,
  gradientRect,
  mix,
  outOfFocus,
  withShadow,
} from "@repo/design-system/components/contents/physics/canvas/paint";
import { getColor } from "@repo/design-system/lib/color";
import { CAR_COLORS } from "@repo/design-system/lib/material/car";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { SKY_COLORS } from "@repo/design-system/lib/material/sky";
import { Schema } from "effect";
import type p5 from "p5";

/**
 * A side view of a straight road on a clear day, the stage of the
 * kinematics sketches: sky deep overhead and hazy at the horizon, hills and a
 * tree line out of focus behind and paler with distance, the road sharp in
 * front, and white posts at even distances, so a car's position can be read
 * against them.
 */

/** Where the road lies on the canvas and how metres map onto it. */
const RoadSchema = Schema.Struct({
  /** The height of the scene band, in pixels. */
  height: Schema.Finite,
  /** The canvas x of the road's zero, in pixels. */
  origin: Schema.Finite,
  /** Pixels per metre along the road. */
  scale: Schema.Finite,
  /** The canvas y of the road surface where the wheels stand. */
  surface: Schema.Finite,
  /** The top of the scene band, in pixels. */
  top: Schema.Finite,
});
export type Road = typeof RoadSchema.Type;

/** The canvas x of a position on the road, in metres. */
export function roadX(road: Road, metres: number) {
  return road.origin + metres * road.scale;
}

/** A gentle ridge line made of a few sines, the same on every frame. */
function ridge(x: number, seed: number) {
  return (
    Math.sin(x * 0.006 + seed) * 0.5 +
    Math.sin(x * 0.017 + seed * 2.1) * 0.3 +
    Math.sin(x * 0.041 + seed * 3.7) * 0.2
  );
}

/** Paints the sky and the far landscape, blurred as a lens focused on the road shows them. */
export function paintLandscape(sketch: p5, road: Road) {
  const { width } = sketch;
  gradientRect(sketch, { height: road.height, width, x: 0, y: road.top }, [
    [0, SKY_COLORS.skyZenith],
    [0.7, mix(SKY_COLORS.skyZenith, SKY_COLORS.skyHaze, 0.75)],
    [1, SKY_COLORS.skyHaze],
  ]);
  const horizon = road.surface - road.height * 0.18;
  outOfFocus(sketch, 3, () => {
    sketch.noStroke();
    sketch.fill(mix(ROAD_COLORS.foliageShade, SKY_COLORS.skyHaze, 0.62));
    sketch.beginShape();
    sketch.vertex(0, road.surface);
    for (let x = 0; x <= width; x += 8) {
      sketch.vertex(
        x,
        horizon - road.height * 0.16 - ridge(x, 1.3) * road.height * 0.08
      );
    }
    sketch.vertex(width, road.surface);
    sketch.endShape(sketch.CLOSE);
    sketch.fill(mix(ROAD_COLORS.foliageDark, SKY_COLORS.skyHaze, 0.3));
    sketch.beginShape();
    sketch.vertex(0, road.surface);
    for (let x = 0; x <= width; x += 6) {
      sketch.vertex(
        x,
        horizon - Math.abs(ridge(x * 2.4, 4.2)) * road.height * 0.12
      );
    }
    sketch.vertex(width, road.surface);
    sketch.endShape(sketch.CLOSE);
  });
}

/**
 * Paints the road: verge, asphalt with its centre dashes, and a white post
 * every `postStep` metres from zero to `length`, the post at zero darker.
 */
export function paintRoad(
  sketch: p5,
  road: Road,
  posts: {
    readonly length: number;
    readonly step: number;
    readonly start?: number;
  }
) {
  const { width } = sketch;
  const depth = road.height * 0.2;
  gradientRect(
    sketch,
    { height: depth * 0.35, width, x: 0, y: road.surface - depth * 0.35 },
    [
      [0, ROAD_COLORS.grass],
      [1, mix(ROAD_COLORS.grass, ROAD_COLORS.foliageDark, 0.5)],
    ]
  );
  gradientRect(sketch, { height: depth, width, x: 0, y: road.surface }, [
    [0, mix(ROAD_COLORS.asphalt, SKY_COLORS.skyHaze, 0.12)],
    [1, mix(ROAD_COLORS.asphalt, getColor("BLACK"), 0.35)],
  ]);
  const below = road.surface + depth;
  if (below < sketch.height) {
    gradientRect(
      sketch,
      { height: sketch.height - below, width, x: 0, y: below },
      [
        [0, mix(ROAD_COLORS.grass, ROAD_COLORS.foliageDark, 0.4)],
        [1, mix(ROAD_COLORS.foliageDark, getColor("BLACK"), 0.35)],
      ]
    );
  }
  sketch.push();
  sketch.noStroke();
  sketch.fill(fade(ROAD_COLORS.roadPaint, 0.8));
  for (let x = -((road.origin % 60) + 60); x < width; x += 60) {
    sketch.rect(x, road.surface + depth * 0.5, 30, Math.max(2, depth * 0.06));
  }
  const first = posts.start ?? 0;
  for (
    let metres = first;
    metres <= posts.length + 1e-9;
    metres += posts.step
  ) {
    const x = roadX(road, metres);
    const tall = depth * 0.9;
    withShadow(
      sketch,
      { blur: 6, color: fade(getColor("BLACK"), 0.5), drop: 2 },
      () => {
        sketch.fill(ROAD_COLORS.distancePost);
        sketch.rect(x - 2.5, road.surface - tall, 5, tall);
      }
    );
    sketch.fill(
      Math.abs(metres) < 1e-9 ? getColor("BLACK") : getColor("SLATE", 600)
    );
    sketch.rect(x - 2.5, road.surface - tall, 5, tall * 0.18);
  }
  sketch.pop();
}

/**
 * A person seen from the side, standing with feet at `at`, `tall` pixels
 * high, mid-stride, in a shirt of `color`.
 */
export function paintPerson(
  sketch: p5,
  at: { readonly x: number; readonly y: number },
  tall: number,
  color: string
) {
  const head = tall * 0.13;
  sketch.push();
  sketch.noStroke();
  sketch.fill(fade(getColor("BLACK"), 0.35));
  sketch.ellipse(at.x, at.y, tall * 0.36, tall * 0.05);
  sketch.stroke(CAR_COLORS.tintedGlass);
  sketch.strokeWeight(tall * 0.07);
  sketch.strokeCap(sketch.ROUND);
  sketch.line(at.x, at.y - tall * 0.46, at.x - tall * 0.08, at.y);
  sketch.line(at.x, at.y - tall * 0.46, at.x + tall * 0.09, at.y);
  sketch.stroke(color);
  sketch.strokeWeight(tall * 0.12);
  sketch.line(at.x, at.y - tall * 0.48, at.x + tall * 0.01, at.y - tall * 0.78);
  sketch.noStroke();
  sketch.fill(mix(getColor("STONE", 600), getColor("WHITE"), 0.35));
  sketch.circle(
    at.x + tall * 0.02,
    at.y - tall * 0.78 - head * 0.75,
    head * 1.5
  );
  sketch.pop();
}
