import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import type { Joint } from "@repo/design-system/components/three/person/stance";
import { pullerJoints } from "@repo/design-system/components/three/person/stance";
import type { Surface } from "@repo/design-system/components/three/surface/detail";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { FIGURE_COLORS } from "@repo/design-system/lib/material/figure";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useMemo } from "react";

/** How far a puller leans back from upright, in radians. */
const LEAN = 0.5;

/** The head from the chin to the crown, as radius and height about its middle, in metres. */
const HEAD = [
  [0, -0.12],
  [0.06, -0.11],
  [0.085, -0.06],
  [0.095, 0.01],
  [0.088, 0.07],
  [0.06, 0.11],
  [0, 0.125],
] as const;

/** The hair over the crown and the back of the head. */
const HAIR = [
  [0.098, -0.02],
  [0.1, 0.04],
  [0.088, 0.09],
  [0.06, 0.12],
  [0, 0.135],
] as const;

/** The skin tones of a team, from one puller to the next. */
const SKINS = [
  FIGURE_COLORS.skinDeep,
  FIGURE_COLORS.skinMid,
  FIGURE_COLORS.skinWarm,
  FIGURE_COLORS.skinLight,
] as const;

/**
 * One part of the body swept along its joints, in the cloth, skin or rubber
 * that the caller composes as its material.
 */
function Part({
  children,
  path,
  radius,
}: {
  readonly children: ReactNode;
  readonly path: readonly Joint[];
  readonly radius: readonly (readonly [number, number])[];
}) {
  return (
    <mesh castShadow receiveShadow>
      <Sweep ends="round" path={path} radius={radius} />
      {children}
    </mesh>
  );
}

/** The material of one part of the body: its colour on cloth, skin or rubber. */
function covering(color: string, surface: Surface) {
  return (
    <SurfaceMaterial
      color={color}
      repeat={[2, 2]}
      roughness={surface === "tissue" ? 0.6 : 0.85}
      surface={surface}
    />
  );
}

/**
 * A person pulling in a tug of war, at real size in metres: in a team shirt,
 * dark trousers and shoes, leaning back against the rope with the front leg
 * braced and both hands closed on the rope. The puller faces +x toward the
 * rope's middle with the rope along x at waist height over the origin, and
 * stands `aside` metres off it toward +z.
 *
 * @param shirt - The team's shirt, which a lab ties to its force's colour
 * @param aside - How far the body stands off the rope, toward +z or -z
 * @param index - Which puller of the team, which picks the skin tone
 */
export function Puller({
  aside,
  index,
  shirt,
}: {
  readonly aside: number;
  readonly index: number;
  readonly shirt: string;
}) {
  const joints = useMemo(() => pullerJoints(LEAN, aside), [aside]);
  const skin = SKINS[index % SKINS.length] ?? FIGURE_COLORS.skinMid;

  return (
    <group>
      <Part
        path={[joints.hip, joints.neck]}
        radius={[
          [0, 0.15],
          [0.55, 0.17],
          [1, 0.12],
        ]}
      >
        {covering(shirt, "cloth")}
      </Part>
      <group position={joints.head}>
        <mesh castShadow>
          <Turn profile={HEAD} />
          <SurfaceMaterial
            color={skin}
            repeat={[1, 1]}
            roughness={0.6}
            surface="tissue"
          />
        </mesh>
        <mesh castShadow position={[-0.01, 0, 0]}>
          <Turn profile={HAIR} />
          <SurfaceMaterial
            color={FIGURE_COLORS.hair}
            repeat={[2, 2]}
            roughness={0.9}
            surface="fur"
          />
        </mesh>
      </group>
      <Part path={[joints.neck, joints.head]} radius={[[0, 0.05]]}>
        {covering(skin, "tissue")}
      </Part>
      {Arr.map(joints.arms, ([shoulder, elbow, hand]) => (
        <group key={`${shoulder[2]}`}>
          <Part
            path={[shoulder, elbow]}
            radius={[
              [0, 0.055],
              [1, 0.045],
            ]}
          >
            {covering(shirt, "cloth")}
          </Part>
          <Part
            path={[elbow, hand]}
            radius={[
              [0, 0.04],
              [1, 0.035],
            ]}
          >
            {covering(skin, "tissue")}
          </Part>
        </group>
      ))}
      {Arr.map(joints.legs, ([hip, knee, ankle]) => (
        <group key={`${hip[2]}`}>
          <Part
            path={[hip, knee, ankle]}
            radius={[
              [0, 0.085],
              [0.5, 0.06],
              [1, 0.045],
            ]}
          >
            {covering(FIGURE_COLORS.trousers, "cloth")}
          </Part>
          <Part
            path={[
              [ankle[0] - 0.06, 0.05, ankle[2]],
              [ankle[0] + 0.16, 0.04, ankle[2]],
            ]}
            radius={[
              [0, 0.05],
              [1, 0.042],
            ]}
          >
            {covering(FIGURE_COLORS.shoe, "rubber")}
          </Part>
        </group>
      ))}
    </group>
  );
}
