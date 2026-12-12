import { useFrame } from "@react-three/fiber";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SEA_COLORS } from "@repo/design-system/lib/material/sea";
import { useEffect, useMemo } from "react";
import { Color, MeshPhysicalMaterial, PlaneGeometry } from "three";

/** How far the sea runs from its middle each way, in scene units: past the haze, so no edge shows. */
const SEA_REACH = 1400;

/** How many grid cells the sea is drawn with along each side, by the stage's tier. */
const CELLS = { full: 420, light: 320, low: 220, plain: 220 } as const;

/** The deep blue of open water, the paler green-blue light shows through a crest, and the white of its foam. */
const DEEP = new Color(SEA_COLORS.deep);
const CREST = new Color(SEA_COLORS.crest);
const FOAM = new Color(SEA_COLORS.foam);

const VERTEX_HEAD = /* glsl */ `
  uniform float uAmplitude;
  uniform float uNumber;
  uniform float uFrequency;
  uniform float uTime;
  varying float vRise;
  varying float vFar;
`;

/** How far out the swell fades into a flat, hazy sea, as a share of a vertex's reach. */
const FADE = `(1.0 - smoothstep(600.0, ${SEA_REACH.toFixed(1)}, length(position.xy)))`;

/** Tilts the sea's normal to the slope of the swell where it stands. */
const NORMAL_BODY = /* glsl */ `
  float swellPhase = uNumber * position.x - uFrequency * uTime;
  objectNormal = normalize(vec3(uAmplitude * uNumber * sin(swellPhase) * ${FADE}, 0.0, 1.0));
`;

/** Lifts the flat sea into the swell, a regular wave travelling toward +x, with a cross swell and chop on top. */
const VERTEX_BODY = /* glsl */ `
  float phase = uNumber * position.x - uFrequency * uTime;
  float fade = ${FADE};
  float chop = 0.08 * uAmplitude * sin(uNumber * (1.0 * position.x + 1.9 * position.y) - 1.3 * uFrequency * uTime)
    + 0.05 * uAmplitude * sin(uNumber * (4.1 * position.y - 0.6 * position.x) - 1.7 * uFrequency * uTime);
  float rise = uAmplitude * cos(phase) + chop;
  transformed = vec3(position.x, position.y, rise * fade);
  vRise = uAmplitude > 0.0 ? rise / uAmplitude : 0.0;
  vFar = 1.0 - fade;
`;

const FRAGMENT_HEAD = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uCrest;
  uniform vec3 uFoam;
  uniform float uFoamAmount;
  varying float vRise;
  varying float vFar;
`;

/** Colours the water by where it stands on the wave: deep in the troughs, lit through near the crests, foam on the highest. */
const FRAGMENT_BODY = /* glsl */ `
  float lit = smoothstep(-0.2, 1.0, vRise) * (1.0 - vFar);
  vec3 water = mix(uDeep, uCrest, lit * 0.55);
  float foam = uFoamAmount * smoothstep(0.82, 1.02, vRise) * (1.0 - vFar);
  diffuseColor.rgb = mix(water, uFoam, foam);
`;

/**
 * The open sea in a regular swell, as far as the eye reaches: one train of
 * waves `height` from trough to crest and `length` from crest to crest,
 * travelling toward +x and passing each point once a `period`, with a
 * gentler cross swell and chop on top so the surface never looks machined.
 * The water is deep blue in the troughs, lit green-blue through the crests,
 * flecked with foam on steep seas, and mirrors the sky; it dies into the
 * haze far away, so no edge shows. Its still level is y = 0. The lab reads
 * the same wave to float things on it, so they ride it exactly.
 *
 * @param height - The wave height, trough to crest, in scene units
 * @param length - The wavelength, in scene units
 * @param period - The wave period, in seconds
 * @param time - Reads the sea's clock, in seconds
 * @param foam - How much foam the crests carry, from 0 for a calm sea to 1
 */
export function OceanSwell({
  foam,
  height,
  length,
  period,
  time,
}: {
  readonly foam: number;
  readonly height: number;
  readonly length: number;
  readonly period: number;
  readonly time: () => number;
}) {
  const { tier } = useStage();
  const geometry = useMemo(
    () =>
      new PlaneGeometry(SEA_REACH * 2, SEA_REACH * 2, CELLS[tier], CELLS[tier]),
    [tier]
  );
  const water = useMemo(() => {
    const uniforms = {
      uAmplitude: { value: 0 },
      uCrest: { value: CREST },
      uDeep: { value: DEEP },
      uFoam: { value: FOAM },
      uFoamAmount: { value: 0 },
      uFrequency: { value: 0 },
      uNumber: { value: 0 },
      uTime: { value: 0 },
    };
    const material = new MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      color: DEEP,
      ior: 1.33,
      roughness: 0.18,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `${VERTEX_HEAD}\n${shader.vertexShader}`
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>\n${NORMAL_BODY}`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>\n${VERTEX_BODY}`
        );
      shader.fragmentShader =
        `${FRAGMENT_HEAD}\n${shader.fragmentShader}`.replace(
          "#include <color_fragment>",
          `#include <color_fragment>\n${FRAGMENT_BODY}`
        );
    };
    return { material, uniforms };
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      water.material.dispose();
    },
    [geometry, water]
  );

  useFrame(() => {
    water.uniforms.uAmplitude.value = height / 2;
    water.uniforms.uNumber.value = (2 * Math.PI) / length;
    water.uniforms.uFrequency.value = (2 * Math.PI) / period;
    water.uniforms.uFoamAmount.value = foam;
    water.uniforms.uTime.value = time();
  });

  return (
    <mesh
      geometry={geometry}
      material={water.material}
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
    />
  );
}
