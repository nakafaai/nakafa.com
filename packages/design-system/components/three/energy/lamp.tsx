import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { useEffect, useMemo } from "react";
import { Object3D } from "three";

/** The lamp's moulded body: its width, height and depth, in metres. */
const BODY = { deep: 0.085, high: 0.3, wide: 0.13 } as const;

/** How far below the wall hook the lamp's body hangs, and how far out from the wall. */
const HANG = { below: 0.06, out: 0.14 } as const;

/** The radius of the LED's lens under the body. */
const LENS = 0.034;

/**
 * Where the cord leaves the lamp's gear, from the hook, toward the bag below:
 * a lab hangs the bag's cord from here.
 */
export const LAMP_CORD = [
  0.03,
  -(HANG.below + BODY.high + 0.01),
  HANG.out,
] as const;

/** The outline of a sandbag 0.3 m tall, base to tied neck, as radius and height pairs. */
const BAG = [
  [0, 0],
  [0.06, 0.004],
  [0.1, 0.025],
  [0.112, 0.07],
  [0.11, 0.15],
  [0.098, 0.21],
  [0.06, 0.255],
  [0.024, 0.272],
  [0.02, 0.29],
  [0.028, 0.3],
  [0, 0.302],
] as const;

/** The sandbag's height, from its base to the knot its cord is tied to. */
export const BAG_HEIGHT = 0.3;

/** The cone of the LED: wide and soft at its edge, fading with distance like real light. */
const CONE = { angle: 1.05, decay: 2, penumbra: 0.85 } as const;

/**
 * A gravity lamp hanging from a hook on the wall at its origin: a moulded
 * body with the gear train and the small generator inside, the pulley the
 * cord runs over, and the LED behind its lens underneath, which lights the
 * room below as brightly as `glow` says. The light is the lamp's own: it
 * comes from the lens and falls on the wall, the floor and the bag.
 *
 * @param glow - How brightly the LED shines, from 0 for dark to 1 for its full power
 */
export function GravityLamp({ glow }: { readonly glow: number }) {
  const aim = useMemo(() => new Object3D(), []);
  useEffect(() => {
    aim.position.set(0.05, -2.4, 0.5);
    aim.updateMatrixWorld();
  }, [aim]);

  return (
    <group>
      <mesh castShadow>
        <Sweep
          ends="round"
          path={[
            [0, 0.02, 0],
            [0, 0.02, HANG.out - 0.03],
            [0, -0.01, HANG.out],
            [0, -0.045, HANG.out - 0.012],
          ]}
          radius={0.005}
        />
        <Matter of="steel" />
      </mesh>
      <mesh castShadow position={[0, 0.02, 0.004]}>
        <boxGeometry args={[0.04, 0.06, 0.008]} />
        <Matter of="steel" />
      </mesh>
      <group position={[0, -HANG.below - BODY.high / 2, HANG.out]}>
        <RoundedBox
          args={[BODY.wide, BODY.high, BODY.deep]}
          castShadow
          radius={0.03}
          receiveShadow
          smoothness={5}
        >
          <Matter color={MACHINE_COLORS.carbonShell} of="plastic" />
        </RoundedBox>
        <mesh position={[0, BODY.high / 2 - 0.06, BODY.deep / 2 + 0.001]}>
          <cylinderGeometry args={[0.032, 0.032, 0.012, 40]} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
        <mesh
          position={[0, BODY.high / 2 - 0.06, BODY.deep / 2 + 0.006]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.026, 0.026, 0.008, 40]} />
          <Matter of="aluminium" />
        </mesh>
        <mesh position={[0, -BODY.high / 2 - 0.004, 0]}>
          <cylinderGeometry args={[LENS + 0.008, LENS + 0.012, 0.012, 40]} />
          <Matter color={MACHINE_COLORS.carbonShell} of="plastic" />
        </mesh>
        <mesh position={[0, -BODY.high / 2 - 0.011, 0]}>
          <cylinderGeometry args={[LENS, LENS, 0.004, 40]} />
          <Matter
            color={ENERGY_COLORS.ledGlow}
            glow={0.2 + 3.2 * glow}
            of="light"
          />
        </mesh>
        <primitive object={aim} />
        <spotLight
          {...CONE}
          color={ENERGY_COLORS.ledGlow}
          distance={6}
          intensity={glow * 9}
          position={[0, -BODY.high / 2 - 0.02, 0]}
          target={aim}
        />
      </group>
    </group>
  );
}

/**
 * A canvas sandbag tied at its neck, standing on y = 0 with its knot at
 * `BAG_HEIGHT`: full and slumped at its base as sand settles, gathered and
 * tied at the top.
 */
export function SandBag() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={BAG} />
        <Matter color={ENERGY_COLORS.bagCanvas} of="cloth" />
      </mesh>
      <mesh castShadow position={[0, 0.268, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.016, 24]} />
        <Matter color={MACHINE_COLORS.hemp} of="cloth" />
      </mesh>
    </group>
  );
}
