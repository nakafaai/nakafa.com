import { solarPower } from "@repo/design-system/components/contents/physics/renewable-energy/storage/battery";

/**
 * Where the moon stands while the post is in night: high over the roof and
 * toward the camera, so its pale light falls on the front of the post.
 */
const MOON = [-0.35, 0.8, 0.45] as const;

/** How far the sun's path leans toward the front of the post, which keeps its face lit through the day. */
const LEAN = 0.35;

/**
 * The sky over the post at `hour`: night while the roof makes no power,
 * with the moon as its light, and otherwise the unit direction toward the
 * sun, rising in the east (−x) at six, standing high at noon and setting in
 * the west (+x) at eighteen. Near dawn and dusk the sun stands low, so its
 * light comes in long and weak.
 *
 * @param hour - The hour of the day, from 0 to 24
 */
export function skyAt(hour: number) {
  if (solarPower(hour) <= 0) {
    return { night: true, toward: normalize(MOON) } as const;
  }
  const angle = ((hour - 6) / 12) * Math.PI;
  return {
    night: false,
    toward: normalize([-Math.cos(angle), Math.sin(angle), LEAN]),
  } as const;
}

/** The hour written as a clock reads it, from 00:00 to 23:45. */
export function clockTime(hour: number) {
  const quarter = Math.round(hour * 4) / 4;
  const whole = Math.floor(quarter) % 24;
  const minutes = Math.round((quarter - Math.floor(quarter)) * 60);
  return `${String(whole).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** The direction of `vector`, at unit length. */
function normalize(vector: readonly [number, number, number]) {
  const length = Math.hypot(...vector);
  return [vector[0] / length, vector[1] / length, vector[2] / length] as const;
}
