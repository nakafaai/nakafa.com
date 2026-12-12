import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, ShaderMaterial, Vector2, Vector4 } from "three";

/** How the sheet is placed over the water: its corners lie on the water's plane. */
const VERTEX = /* glsl */ `
varying vec2 vPlace;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPlace = world.xz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * The front of one sound over open water as it meets a straight wall: the
 * circle it spreads on from where it was made, and, once it has reached the
 * wall, the circle the wall sends back, which spreads from the mirror image
 * of the source behind the wall. Nothing is drawn behind the wall, so the
 * sound never passes through it. Each front is a line of even width on the
 * screen, eased at its edges.
 */
const FRAGMENT = /* glsl */ `
uniform vec2 source;
uniform float wall;
uniform float radius;
uniform float width;
uniform vec4 span;
uniform vec3 outward;
uniform vec3 back;
varying vec2 vPlace;

float front(float distanceFrom) {
  float off = abs(distanceFrom - radius);
  float soft = fwidth(distanceFrom);
  return 1.0 - smoothstep(width * soft, (width + 1.5) * soft, off);
}

void main() {
  if (vPlace.x < wall) discard;
  vec2 mirror = vec2(2.0 * wall - source.x, source.y);
  float out1 = front(distance(vPlace, source));
  float reached = step(source.x - wall, radius);
  float out2 = front(distance(vPlace, mirror)) * reached;
  float edgeX = 1.0 - smoothstep(span.y - 40.0, span.y, vPlace.x);
  float edgeZ = smoothstep(span.z, span.z + 40.0, vPlace.y) * (1.0 - smoothstep(span.w - 40.0, span.w, vPlace.y));
  float alpha = max(out1, out2) * edgeX * edgeZ;
  if (alpha < 0.01) discard;
  vec3 color = out2 > out1 ? back : outward;
  gl_FragColor = vec4(color, alpha * 0.9);
  #include <colorspace_fragment>
}
`;

/**
 * The fronts of a sound made at `source` on open water, `radius()` metres
 * out, drawn as a sheet just over the water: the circle going out, and once
 * it has reached the wall standing on x = `wall`, the circle the wall sends
 * back, each in its own colour. Nothing shows behind the wall.
 *
 * @param back - The colour of the front the wall sends back
 * @param height - How high over the water the sheet lies, in metres, clear of the swell
 * @param outward - The colour of the front going out
 * @param radius - Reads how far the sound has travelled, in metres
 * @param source - Where the sound was made, as x and z
 * @param span - How far the sheet reaches: its least and greatest x, then z
 * @param wall - Where the reflecting wall stands along x, on the sheet's least-x side
 * @param width - How wide each front is drawn, in screen pixels
 */
export function EchoFronts({
  back,
  height,
  outward,
  radius,
  source,
  span,
  wall,
  width,
}: {
  readonly back: string;
  readonly height: number;
  readonly outward: string;
  readonly radius: () => number;
  readonly source: readonly [number, number];
  readonly span: readonly [number, number, number, number];
  readonly wall: number;
  readonly width: number;
}) {
  const [sourceX, sourceZ] = source;
  const [minX, maxX, minZ, maxZ] = span;
  const material = useMemo(
    () =>
      new ShaderMaterial({
        depthWrite: false,
        fragmentShader: FRAGMENT,
        transparent: true,
        uniforms: {
          back: { value: new Color(back) },
          outward: { value: new Color(outward) },
          radius: { value: 0 },
          source: { value: new Vector2(sourceX, sourceZ) },
          span: { value: new Vector4(minX, maxX, minZ, maxZ) },
          wall: { value: wall },
          width: { value: width },
        },
        vertexShader: VERTEX,
      }),
    [back, maxX, maxZ, minX, minZ, outward, sourceX, sourceZ, wall, width]
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(() => {
    const uniform = material.uniforms.radius;
    if (uniform !== undefined) {
      uniform.value = radius();
    }
  });

  return (
    <mesh
      material={material}
      position={[(minX + maxX) / 2, height, (minZ + maxZ) / 2]}
      renderOrder={2}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[maxX - minX, maxZ - minZ, 1, 1]} />
    </mesh>
  );
}
