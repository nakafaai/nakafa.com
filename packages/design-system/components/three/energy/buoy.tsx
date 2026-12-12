import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { Array as Arr } from "effect";

/** How deep the float sits in still water, from its waterline to its keel, in metres. */
const BUOY_DRAFT = 2.6;

/** The float's outline from keel to deck, as radius and height pairs above its keel, in metres. */
const FLOAT = [
  [0, 0],
  [2.6, 0.05],
  [3.6, 0.6],
  [4, 1.6],
  [4, 3.6],
  [3.85, 4.05],
  [3.2, 4.25],
  [0, 4.3],
] as const;

/** The band of antifouling paint round the float's waterline, as radius and height pairs above its keel. */
const BAND = [
  [3.62, 0.62],
  [4.03, 1.6],
  [4.03, 3.05],
] as const;

/**
 * A wave-energy buoy, a point absorber as one is moored at sea: a squat
 * steel float painted signal yellow with dark antifouling round its
 * waterline, a lattice mast with its navigation light and radar
 * reflector, and the spar that runs down from its keel to the tether and
 * the generator on the seabed. Its origin is the float's still waterline;
 * the lab lifts it on the swell.
 */
export function WaveBuoy() {
  return (
    <group position={[0, -BUOY_DRAFT, 0]}>
      <mesh castShadow receiveShadow>
        <Turn profile={FLOAT} />
        <Matter color={ENERGY_COLORS.buoyPaint} of="enamel" />
      </mesh>
      <mesh>
        <Turn profile={BAND} />
        <Matter color={MACHINE_COLORS.antifouling} of="paint" />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="flat"
          path={[
            [0, 0.2, 0],
            [0, -14, 0],
          ]}
          radius={0.7}
        />
        <Matter color={MACHINE_COLORS.antifouling} of="paint" />
      </mesh>
      <group position={[0, 4.3, 0]}>
        {Arr.map([0, 1, 2] as const, (leg) => {
          const turn = (leg * 2 * Math.PI) / 3;
          return (
            <mesh castShadow key={leg}>
              <Sweep
                ends="flat"
                path={[
                  [Math.cos(turn) * 0.9, 0, Math.sin(turn) * 0.9],
                  [Math.cos(turn) * 0.25, 5.4, Math.sin(turn) * 0.25],
                ]}
                radius={0.09}
              />
              <Matter color={ENERGY_COLORS.buoyPaint} of="enamel" />
            </mesh>
          );
        })}
        {Arr.map([1.4, 2.8, 4.2] as const, (rung) => (
          <mesh castShadow key={rung} position={[0, rung, 0]}>
            <cylinderGeometry
              args={[0.9 - rung * 0.12, 0.9 - rung * 0.12, 0.12, 24, 1, true]}
            />
            <Matter color={ENERGY_COLORS.buoyPaint} of="enamel" />
          </mesh>
        ))}
        <mesh castShadow position={[0, 5.55, 0]}>
          <cylinderGeometry args={[0.32, 0.36, 0.3, 24]} />
          <Matter color={MACHINE_COLORS.carbonShell} of="plastic" />
        </mesh>
        <mesh position={[0, 5.92, 0]}>
          <sphereGeometry args={[0.3, 24, 16]} />
          <Matter color={ENERGY_COLORS.buoyPaint} glow={2.4} of="light" />
        </mesh>
        <mesh castShadow position={[0, 4.6, 0]} rotation={[0.6, 0.4, 0.5]}>
          <octahedronGeometry args={[0.5, 0]} />
          <Matter of="aluminium" />
        </mesh>
      </group>
    </group>
  );
}
