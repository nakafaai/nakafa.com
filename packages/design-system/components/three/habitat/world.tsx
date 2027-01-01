import {
  CLOUD_LIFT,
  useGlobe,
} from "@repo/design-system/components/three/habitat/planet";

/**
 * The bare ground of a dry rocky world, worked out at every point of the
 * sphere from its direction, so it has no seam, no pinch at the poles and no
 * end to its detail however near the camera comes: bright wind-blown dust
 * over broad darker plains of basalt, both streaked by the wind and pitted by
 * craters of three sizes, each with a dark floor and a bright rim, and frost
 * on both poles with a ragged edge. The tones are photographed sRGB, turned
 * linear for the light to work on.
 */
const DRY_GROUND = /* glsl */ `
const vec3 DUST = vec3(0.78, 0.52, 0.34);
const vec3 RUST = vec3(0.6, 0.36, 0.23);
const vec3 BASALT = vec3(0.33, 0.24, 0.2);
const vec3 FROST = vec3(0.93, 0.92, 0.9);

/** A crater field at one scale: below 0 on a floor, above 0 on a rim, 0 between craters. */
float craters(vec3 p, float share, float depth) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  float nearest = 8.0;
  float owner = 0.0;
  for (int i = -1; i <= 1; i++) {
    for (int j = -1; j <= 1; j++) {
      for (int k = -1; k <= 1; k++) {
        vec3 corner = vec3(float(i), float(j), float(k));
        vec3 point = vec3(
          chance(cell + corner),
          chance(cell + corner + vec3(13.1, 7.7, 3.3)),
          chance(cell + corner + vec3(5.3, 17.9, 11.1))
        );
        float reach = length(corner + point - f);
        if (reach < nearest) {
          nearest = reach;
          owner = chance(cell + corner + vec3(29.7, 3.1, 19.3));
        }
      }
    }
  }
  if (owner > share) {
    return 0.0;
  }
  float size = 0.18 + 0.3 * owner / share;
  float floorShade = 1.0 - smoothstep(size * 0.7, size, nearest);
  float rim = exp(-pow((nearest - size) / (0.22 * size), 2.0));
  return depth * (0.9 * rim - floorShade);
}

vec3 groundAt(vec3 place, vec2 uv) {
  vec3 p = place * 1.7 + vec3(3.7, 1.9, 8.3);
  float plains = smoothstep(0.44, 0.6, billowed(p * 1.3));
  float streaks = layered(vec3(p.x * 4.0, p.y * 11.0, p.z * 4.0));
  float shade = craters(p * 3.2, 0.45, 0.3)
    + craters(p * 9.0, 0.55, 0.2)
    + craters(p * 24.0, 0.6, 0.12);
  float band = 0.35 + 0.3 * sin(asin(clamp(place.y, -1.0, 1.0)) * 3.0);
  vec3 tone = mix(mix(DUST, RUST, band), BASALT, plains);
  tone *= max(0.2, 1.0 + shade + 0.16 * (streaks - 0.5));
  float latitude = degrees(asin(clamp(abs(place.y), 0.0, 1.0)));
  float edge = (layered(p * 6.0) - 0.5) * 10.0;
  tone = mix(tone, FROST, smoothstep(66.0, 76.0, latitude + edge));
  return pow(tone, vec3(2.2));
}
`;

/**
 * A rocky planet no image has measured, such as a planet set in a problem,
 * seen from orbit: dry ground of dust, basalt plains, craters and polar
 * frost, worked out from noise, under the same drifting weather and the same
 * light, dusk and limb as the Earth, so the two read as worlds of one kind.
 *
 * @param radius - The planet's radius, in scene units
 * @param sun - The direction toward the sun, in the scene
 * @param weather - Which weather the planet has
 */
export function World({
  radius,
  sun,
  weather = 11,
}: {
  readonly radius: number;
  readonly sun: readonly [number, number, number];
  readonly weather?: number;
}) {
  const { clouds, surface } = useGlobe({ ground: DRY_GROUND, sun, weather });

  return (
    <group>
      <mesh material={surface}>
        <sphereGeometry args={[radius, 160, 80]} />
      </mesh>
      <mesh material={clouds} renderOrder={1}>
        <sphereGeometry args={[radius * CLOUD_LIFT, 160, 80]} />
      </mesh>
    </group>
  );
}
