import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";

/** How far a pole is set into the ground below y = 0, as a share of its height. */
const BURIED = 0.1;

/** The crossarm's thickness, as a share of the pole's radius. */
const BEAM = 0.55;

/**
 * A pole that carries an overhead line: a creosoted timber pole for a
 * village line, or a galvanised steel pole for a transmission line, set
 * into the ground with a crossarm `arm` metres long across its top, along
 * z. The pole's top and the crossarm's top stand `high` metres up, where
 * the wire rests near the crossarm's ends.
 *
 * @param arm - The crossarm's length, in metres
 * @param high - The height of the crossarm's top above the ground, in metres
 * @param radius - The pole's radius at the ground, in metres
 * @param steel - Whether the pole is galvanised steel rather than timber
 */
export function LinePole({
  arm,
  high,
  radius,
  steel = false,
}: {
  readonly arm: number;
  readonly high: number;
  readonly radius: number;
  readonly steel?: boolean;
}) {
  const beam = radius * BEAM;

  return (
    <group>
      <mesh castShadow>
        <Sweep
          ends="flat"
          path={[
            [0, -high * BURIED, 0],
            [0, high, 0],
          ]}
          radius={radius}
        />
        {steel ? (
          <Matter color={MACHINE_COLORS.galvanised} of="enamel" />
        ) : (
          <Matter of="oak" />
        )}
      </mesh>
      <mesh castShadow position={[0, high - beam, 0]}>
        <Sweep
          ends="flat"
          path={[
            [0, 0, -arm / 2],
            [0, 0, arm / 2],
          ]}
          radius={beam}
        />
        {steel ? (
          <Matter color={MACHINE_COLORS.galvanised} of="enamel" />
        ) : (
          <Matter of="oak" />
        )}
      </mesh>
    </group>
  );
}
