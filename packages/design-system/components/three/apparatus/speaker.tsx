import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { SPEAKER_COLORS } from "@repo/design-system/lib/material/speaker";

/**
 * A two-way loudspeaker cabinet as a school lends out for a sound lesson, in
 * metres: its width, height and depth, and where its woofer and its
 * tweeter sit up its front.
 */
const SPEAKER = {
  deep: 0.24,
  tall: 0.4,
  tweeter: 0.31,
  wide: 0.24,
  woofer: 0.15,
} as const;

/**
 * The woofer turned about its axis, from the middle of its dust cap out to
 * its steel frame, as radius and depth in front of the baffle: a domed cap,
 * a paper cone sunk into the cabinet, a rolled rubber surround and the
 * frame's flange.
 */
const WOOFER = [
  [0, 0.004],
  [0.018, 0.0],
  [0.024, -0.012],
  [0.072, -0.004],
  [0.078, 0.002],
  [0.084, 0.005],
  [0.09, 0.002],
  [0.095, 0.002],
  [0.098, 0],
] as const;

/** The tweeter's silk dome in its faceplate, from the dome's crown out. */
const TWEETER = [
  [0, 0.011],
  [0.01, 0.009],
  [0.016, 0.003],
  [0.019, 0.001],
  [0.034, 0.002],
  [0.036, 0],
] as const;

/** The bass port's flared tube, seen from its mouth in the baffle. */
const PORT = [
  [0.022, -0.06],
  [0.022, -0.004],
  [0.026, 0],
  [0.03, 0.001],
] as const;

/** The stand's tube, from the floor plate to the cabinet's foot. */
const POLE = [
  [0, 0, 0],
  [0, 1, 0],
] as const;

/**
 * A two-way loudspeaker on its stand, its front facing +x: a satin-black
 * cabinet with rounded edges, a paper-cone woofer in its rubber surround
 * under a silk-dome tweeter, a flared bass port, and the steel stand that
 * raises its woofer to `height` metres above the floor it stands on at the
 * origin. Its speaker cable runs down the stand.
 *
 * @param height - How high the middle of the woofer stands, in metres
 */
export function Speaker({ height }: { readonly height: number }) {
  const foot = height - SPEAKER.woofer;

  return (
    <group>
      <mesh castShadow position={[0, 0.006, 0]} receiveShadow>
        <Turn
          profile={[
            [0, 0.012],
            [0.15, 0.012],
            [0.16, 0.004],
            [0.16, 0],
          ]}
        />
        <Matter color={SPEAKER_COLORS.stand} of="enamel" />
      </mesh>
      <mesh castShadow receiveShadow scale={[1, foot, 1]}>
        <Sweep path={POLE} radius={0.022} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      <mesh castShadow receiveShadow>
        <Sweep
          path={[
            [-0.03, foot - 0.02, 0.026],
            [-0.03, foot * 0.5, 0.03],
            [-0.02, 0.02, 0.05],
            [0.1, 0.004, 0.2],
          ]}
          radius={0.004}
        />
        <Matter color={SPEAKER_COLORS.cable} of="rubber" />
      </mesh>
      <group position={[0, foot, 0]}>
        <RoundedBox
          args={[SPEAKER.deep, SPEAKER.tall, SPEAKER.wide]}
          castShadow
          position={[0, SPEAKER.tall / 2, 0]}
          radius={0.012}
          receiveShadow
          smoothness={4}
        >
          <SurfaceMaterial
            bump={0.4}
            coat={0.25}
            color={SPEAKER_COLORS.cabinet}
            repeat={[2, 3]}
            roughness={0.55}
            surface="paint"
          />
        </RoundedBox>
        <group
          position={[SPEAKER.deep / 2, SPEAKER.woofer, 0]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <mesh castShadow receiveShadow>
            <Turn profile={WOOFER} />
            <Matter color={SPEAKER_COLORS.cone} of="paper" />
          </mesh>
        </group>
        <group
          position={[SPEAKER.deep / 2, SPEAKER.tweeter, 0]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <mesh castShadow receiveShadow>
            <Turn profile={TWEETER} />
            <Matter color={SPEAKER_COLORS.dome} of="cloth" />
          </mesh>
        </group>
        <group
          position={[SPEAKER.deep / 2, SPEAKER.tall - 0.035, 0]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <mesh receiveShadow>
            <Turn profile={PORT} />
            <Matter color={SPEAKER_COLORS.cabinet} of="plastic" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
