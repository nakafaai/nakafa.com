import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, DoubleSide, ShaderMaterial, Vector2, Vector4 } from "three";

/** How finely the field's sheet is divided: the shader draws every crest, so two triangles do. */
const SEGMENTS = 1;

/** How the sheet is placed over the ground: its corners lie on the ground's plane. */
const VERTEX = /* glsl */ `
varying vec2 vPlace;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPlace = world.xz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * The sound in front of two sources in step, as the eye would see it if
 * compressions glowed: each source sends out circular crests, which add
 * where they arrive in step and cancel where a crest meets a trough, so the
 * crests brighten along the loud directions and vanish along the quiet ones
 * between. In front of the listening line the loudness along it is drawn as
 * a band whose width grows with the loudness. The sheet fades at its edges
 * and behind the sources, so it never shows a border.
 */
const FRAGMENT = /* glsl */ `
uniform vec2 first;
uniform vec2 second;
uniform float wave;
uniform float phase;
uniform float line;
uniform float band;
uniform vec4 span;
uniform vec3 crest;
uniform vec3 loud;
varying vec2 vPlace;

void main() {
  float r1 = distance(vPlace, first);
  float r2 = distance(vPlace, second);
  float k = 6.2831853 / wave;
  float a = cos(k * r1 - phase);
  float b = cos(k * r2 - phase);
  float together = abs(cos(k * (r1 - r2) * 0.5));
  float sum = (a + b) * 0.5;
  float glow = smoothstep(0.35, 0.95, sum) * (0.25 + 0.75 * together);
  float ahead = smoothstep(first.x, first.x + 0.3, vPlace.x);
  float beforeLine = 1.0 - smoothstep(line - 0.02, line + 0.25, vPlace.x);
  float edgeX = smoothstep(span.x, span.x + 0.4, vPlace.x) * (1.0 - smoothstep(span.y - 0.4, span.y, vPlace.x));
  float edgeZ = smoothstep(span.z, span.z + 0.6, vPlace.y) * (1.0 - smoothstep(span.w - 0.6, span.w, vPlace.y));
  float fade = edgeX * edgeZ * ahead;
  float dl1 = distance(vec2(line, vPlace.y), first);
  float dl2 = distance(vec2(line, vPlace.y), second);
  float level = pow(cos(3.1415927 * (dl1 - dl2) / wave), 2.0);
  float inBand = step(line - band * level, vPlace.x) * step(vPlace.x, line);
  float bandAlpha = inBand * (0.2 + 0.7 * level) * edgeZ;
  vec3 color = mix(crest, loud, inBand);
  float alpha = max(glow * 0.5 * fade * beforeLine, bandAlpha * 0.85);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`;

/**
 * The field of sound in front of two loudspeakers driven in step, drawn as a
 * glowing sheet just over the ground: the crests each sends out, which
 * brighten where they arrive together and fade where they cancel, and at
 * the listening line `line` metres in front a band as wide as the loudness
 * there. The crests move out one wavelength each time `phase` grows by a
 * whole turn, which the lab reads from its clock every frame.
 *
 * @param band - How wide the loudness band is where the sound is loudest, in metres
 * @param crest - The colour of the crests
 * @param line - How far in front of the sources the listening line runs, along x
 * @param loud - The colour of the loudness band
 * @param phase - Reads how far the crests have moved out, in radians
 * @param sources - Where the two sources stand on the ground, as x and z
 * @param span - How far the sheet reaches: its least and greatest x, then z
 * @param wavelength - The sound's wavelength, in metres
 */
export function SoundField({
  band,
  crest,
  line,
  loud,
  phase,
  sources,
  span,
  wavelength,
}: {
  readonly band: number;
  readonly crest: string;
  readonly line: number;
  readonly loud: string;
  readonly phase: () => number;
  readonly sources: readonly [
    readonly [number, number],
    readonly [number, number],
  ];
  readonly span: readonly [number, number, number, number];
  readonly wavelength: number;
}) {
  const [[firstX, firstZ], [secondX, secondZ]] = sources;
  const [minX, maxX, minZ, maxZ] = span;
  const material = useMemo(
    () =>
      new ShaderMaterial({
        depthWrite: false,
        fragmentShader: FRAGMENT,
        side: DoubleSide,
        transparent: true,
        uniforms: {
          band: { value: band },
          crest: { value: new Color(crest) },
          first: { value: new Vector2(firstX, firstZ) },
          line: { value: line },
          loud: { value: new Color(loud) },
          phase: { value: 0 },
          second: { value: new Vector2(secondX, secondZ) },
          span: { value: new Vector4(minX, maxX, minZ, maxZ) },
          wave: { value: wavelength },
        },
        vertexShader: VERTEX,
      }),
    [
      band,
      crest,
      firstX,
      firstZ,
      line,
      loud,
      maxX,
      maxZ,
      minX,
      minZ,
      secondX,
      secondZ,
      wavelength,
    ]
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(() => {
    const uniform = material.uniforms.phase;
    if (uniform !== undefined) {
      uniform.value = phase();
    }
  });

  return (
    <mesh
      material={material}
      position={[(minX + maxX) / 2, 0, (minZ + maxZ) / 2]}
      renderOrder={2}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[maxX - minX, maxZ - minZ, SEGMENTS, SEGMENTS]} />
    </mesh>
  );
}
