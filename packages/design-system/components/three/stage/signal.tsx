import { RoundedBox } from "@react-three/drei";
import { Turn } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { Array as Arr, Schema } from "effect";

/** Which lamp of a traffic signal is lit. */
const LampSchema = Schema.Literals(["red", "amber", "green"]);
type Lamp = typeof LampSchema.Type;

/** The pole, in metres, as radius and height: driven into the verge and capped at the top. */
const POLE = [
  [0, -0.3],
  [0.055, -0.3],
  [0.055, 3.02],
  [0.045, 3.07],
  [0, 3.08],
] as const;

/** The housing on top of the pole, in metres. */
const HOUSING = { deep: 0.24, middle: 2.6, tall: 0.92, wide: 0.32 } as const;

/** A lamp's lens, as radius and height: a shallow dome. */
const LENS = [
  [0.1, 0],
  [0.075, 0.012],
  [0, 0.018],
] as const;

/** How far apart the lamps stand, from the middle one. */
const PITCH = 0.29;

/** Each lamp from the top down, with its colour and its height from the housing's middle. */
const LAMPS = [
  { color: MACHINE_COLORS.signalRed, lamp: "red", up: PITCH },
  { color: MACHINE_COLORS.signalAmber, lamp: "amber", up: 0 },
  { color: MACHINE_COLORS.signalGreen, lamp: "green", up: -PITCH },
] as const;

/**
 * A traffic signal at the roadside: a grey steel pole driven into the verge
 * with a black housing on top and its red, amber and green lamps, each under
 * a visor, facing the traffic that comes toward it. The lit lamp glows; the
 * others are dark glass. It is drawn in metres with its foot at the ground
 * at the origin and its lamps facing −x, toward traffic driving along +x.
 *
 * @param lit - The lamp that is lit
 */
export function TrafficSignal({ lit }: { readonly lit: Lamp }) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={POLE} />
        <SurfaceMaterial
          color={ROAD_COLORS.lampPost}
          metalness={0.6}
          roughness={0.45}
          surface="paint"
        />
      </mesh>
      <group position={[0, HOUSING.middle, 0]}>
        <RoundedBox
          args={[HOUSING.deep, HOUSING.tall, HOUSING.wide]}
          castShadow
          radius={0.03}
          smoothness={3}
        >
          <SurfaceMaterial
            color={MACHINE_COLORS.signalHousing}
            roughness={0.6}
            surface="paint"
          />
        </RoundedBox>
        {Arr.map(LAMPS, (lamp) => (
          <group key={lamp.lamp} position={[-HOUSING.deep / 2, lamp.up, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <Turn profile={LENS} />
              {lamp.lamp === lit ? (
                <SurfaceMaterial
                  color={lamp.color}
                  glow={lamp.color}
                  roughness={0.15}
                  shine={2.6}
                  surface="polished"
                />
              ) : (
                <SurfaceMaterial
                  color={MACHINE_COLORS.signalHousing}
                  roughness={0.12}
                  surface="polished"
                />
              )}
            </mesh>
            <RoundedBox
              args={[0.13, 0.014, 0.24]}
              castShadow
              position={[-0.06, 0.115, 0]}
              radius={0.005}
              smoothness={2}
            >
              <SurfaceMaterial
                color={MACHINE_COLORS.signalHousing}
                roughness={0.6}
                surface="paint"
              />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
}
