import { useFrame } from "@react-three/fiber";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { STREET_COLORS } from "@repo/design-system/lib/material/street";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useRef } from "react";
import type { Group } from "three";

/** The colours of a passenger's clothes and skin, as a camera sees them indoors. */
const COLORS = {
  hair: STREET_COLORS.hair,
  shirt: STREET_COLORS.shirt,
  shoe: STREET_COLORS.shoe,
  skin: STREET_COLORS.skin,
  trousers: STREET_COLORS.trousers,
} as const;

/**
 * How high the hips stand over the floor on average, how far they rise as
 * the legs pass each other and fall as they spread, and the lengths of the
 * bones, in metres: the stance leg stays straight and its foot stays on the
 * floor.
 */
const HIP = 0.933;
const BOB = 0.034;
const THIGH = 0.44;
const SHIN = 0.42;
const UPPER_ARM = 0.29;
const FOREARM = 0.27;

/** How far one step carries the walker, in metres: a stride is two steps. */
const STEP = 0.68;

/** How far the legs and the arms swing either way, in radians. */
const LEG_SWING = 0.4;
const ARM_SWING = 0.32;

/** How far the knee folds while the leg swings through, in radians. */
const KNEE_FOLD = 0.75;

/** The trunk from the hips to the neck, and the head from the chin to the crown, as half-widths at heights. */
const TRUNK = [
  [0, 0],
  [0.15, 0.01],
  [0.17, 0.1],
  [0.15, 0.25],
  [0.18, 0.42],
  [0.19, 0.48],
  [0.14, 0.54],
  [0.055, 0.58],
  [0.05, 0.64],
] as const;
const HEAD = [
  [0, 0],
  [0.045, 0.007],
  [0.074, 0.045],
  [0.088, 0.1],
  [0.093, 0.155],
  [0.084, 0.205],
  [0.055, 0.237],
  [0, 0.248],
] as const;
const HAIR = [
  [0.092, 0.12],
  [0.098, 0.17],
  [0.086, 0.222],
  [0.052, 0.252],
  [0, 0.26],
] as const;

/** One bone hanging down from its joint, tapering from `thick` to `thin`. */
function Bone({
  children,
  length,
  thick,
  thin,
}: {
  readonly children: ReactNode;
  readonly length: number;
  readonly thick: number;
  readonly thin: number;
}) {
  return (
    <mesh castShadow>
      <Sweep
        ends="round"
        path={[
          [0, 0, 0],
          [0, -length, 0],
        ]}
        radius={[
          [0, thick],
          [1, thin],
        ]}
      />
      {children}
    </mesh>
  );
}

/** Skin, which takes the light as living tissue does. */
function Skin() {
  return (
    <SurfaceMaterial color={COLORS.skin} roughness={0.8} surface="tissue" />
  );
}

/**
 * A passenger at real size, in metres, standing on y = 0 and facing +x: a
 * shirt, trousers and shoes, the trunk and head turned from outlines and
 * the limbs hung from their joints. The walker strides as far as it has
 * walked, legs and arms swinging in opposition and each knee folding as its
 * leg swings through, so the feet keep pace with the floor.
 *
 * @param walked - Getter for how far the passenger has walked, in metres
 * @param shirt - The shirt's colour, which a lab may tie to the passenger's own readout
 */
export function Passenger({
  shirt = COLORS.shirt,
  walked,
}: {
  readonly shirt?: string;
  readonly walked: () => number;
}) {
  const hips = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const knees = useRef<(Group | null)[]>([]);
  const arms = useRef<(Group | null)[]>([]);

  useFrame(() => {
    const phase = (walked() / STEP) * Math.PI;
    hips.current?.position.set(0, HIP + BOB * Math.cos(2 * phase), 0);
    for (let index = 0; index < 2; index += 1) {
      const side = index === 0 ? 1 : -1;
      const swing = side * Math.sin(phase);
      const forward = side * Math.cos(phase);
      legs.current[index]?.rotation.set(0, 0, LEG_SWING * swing);
      knees.current[index]?.rotation.set(
        0,
        0,
        -KNEE_FOLD * Math.max(forward, 0)
      );
      arms.current[index]?.rotation.set(0, 0, -ARM_SWING * swing);
    }
  });

  return (
    <group position={[0, HIP, 0]} ref={hips}>
      <mesh castShadow scale={[0.6, 1, 1]}>
        <Turn profile={TRUNK} />
        <Matter color={shirt} of="cloth" />
      </mesh>
      <group position={[0.01, 0.62, 0]}>
        <mesh castShadow scale={[1.06, 1, 0.9]}>
          <Turn profile={HEAD} />
          <Skin />
        </mesh>
        <mesh castShadow scale={[1.08, 1, 0.94]}>
          <Turn profile={HAIR} />
          <Matter color={COLORS.hair} of="cloth" />
        </mesh>
      </group>
      {Arr.map([1, -1] as const, (side, index) => (
        <group key={side}>
          <group
            position={[0, -0.02, side * 0.09]}
            ref={(group) => {
              legs.current[index] = group;
            }}
          >
            <Bone length={THIGH} thick={0.078} thin={0.058}>
              <Matter color={COLORS.trousers} of="cloth" />
            </Bone>
            <group
              position={[0, -THIGH, 0]}
              ref={(group) => {
                knees.current[index] = group;
              }}
            >
              <Bone length={SHIN} thick={0.056} thin={0.042}>
                <Matter color={COLORS.trousers} of="cloth" />
              </Bone>
              <mesh castShadow>
                <Sweep
                  ends="round"
                  path={[
                    [-0.04, -SHIN - 0.03, 0],
                    [0.17, -SHIN - 0.045, 0],
                  ]}
                  radius={[
                    [0, 0.042],
                    [1, 0.036],
                  ]}
                />
                <Matter color={COLORS.shoe} of="rubber" />
              </mesh>
            </group>
          </group>
          <group
            position={[0, 0.47, side * 0.19]}
            ref={(group) => {
              arms.current[index] = group;
            }}
          >
            <Bone length={UPPER_ARM} thick={0.05} thin={0.042}>
              <Matter color={shirt} of="cloth" />
            </Bone>
            <group position={[0, -UPPER_ARM, 0]} rotation={[0, 0, 0.25]}>
              <Bone length={FOREARM} thick={0.038} thin={0.03}>
                <Skin />
              </Bone>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}
