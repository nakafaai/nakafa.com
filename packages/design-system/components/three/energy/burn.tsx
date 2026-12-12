import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Lumps } from "@repo/design-system/components/three/apparatus/lumps";
import { Borosilicate } from "@repo/design-system/components/three/apparatus/vessel";
import {
  Burner,
  Flame,
} from "@repo/design-system/components/three/energy/flame";
import {
  BAG_AT,
  BAG_LEAST,
  bagOutline,
  CYLINDER,
  CYLINDER_OUTLINE,
  DISH,
  DISH_OUTLINE,
  DISH_WALL,
  DUCT,
  DUCT_PATH,
  FUEL_FLOOR,
  GAS_HOSE,
  HOOD_OUTLINE,
  neckOf,
  POST_RADIUS,
  POSTS,
} from "@repo/design-system/components/three/energy/hood";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { KITCHEN_COLORS } from "@repo/design-system/lib/material/kitchen";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/** What burns in the dish: lumps of coal, a pool of oil, or gas from a cylinder. */
export type Fuel = "coal" | "gas" | "oil";

/** The hose's radius, from the duct down into the bag's neck. */
const HOSE = 0.016;

/** The pool of oil in the dish, as radius and height, before any of it burns. */
const POOL = [
  [0, 0],
  [0.098, 0],
  [0.098, 0.014],
  [0, 0.014],
] as const;

/** The dish's three legs, from under its floor out to the floor of the room. */
const LEGS = Arr.makeBy(3, (leg) => {
  const angle = (leg / 3) * Math.PI * 2 + Math.PI / 6;
  const [x, z] = [Math.cos(angle), Math.sin(angle)];
  return [
    [DISH.at + x * 0.09, DISH.rim - 0.06, z * 0.09],
    [DISH.at + x * 0.15, 0.006, z * 0.15],
  ] as const;
});

/** The hose's line, one metre down from the duct; the rig stretches it to the bag's neck. */
const HOSE_PATH = [
  [0, 0.02, 0],
  [0, -1, 0],
] as const;

/** The bag's outline at a radius of 1, scaled to its radius every frame. */
const BAG = bagOutline();

/**
 * A rig at its real size in metres, on a floor at y = 0, that catches what a
 * burning fuel gives off: a steel fire dish on three legs with the fuel in
 * it, a glass hood over the flame, a steel duct from the hood's neck up,
 * across and down, held on two posts, and a hose into a rubber bag resting
 * on the floor. As `burnt` runs from 0 to 1 the fuel goes, the flame dies
 * when it is gone, and the bag swells to `full` metres in radius.
 *
 * @example
 * <BurnRig bag={violet} burnt={() => 0.5} fuel="coal" full={0.7} />
 *
 * @param bag - The colour of the bag's rubber
 * @param burnt - The share of the fuel burned so far, read every frame
 * @param fuel - What burns in the dish
 * @param full - The bag's radius when all the fuel has burned, in metres
 */
export function BurnRig({
  bag,
  burnt,
  fuel,
  full,
}: {
  readonly bag: string;
  readonly burnt: () => number;
  readonly fuel: Fuel;
  readonly full: number;
}) {
  const stock = useRef<Group>(null);
  const flame = useRef<Group>(null);
  const swell = useRef<Group>(null);
  const hose = useRef<Group>(null);

  useFrame(() => {
    const share = Math.min(Math.max(burnt(), 0), 1);
    const left = 1 - share;
    const radius = full * Math.max(Math.cbrt(share), BAG_LEAST);
    if (stock.current) {
      stock.current.visible = left > 0.001;
      if (fuel === "coal") {
        stock.current.scale.setScalar(Math.max(Math.cbrt(left), 0.001));
      }
      if (fuel === "oil") {
        stock.current.scale.set(1, Math.max(left, 0.001), 1);
      }
    }
    if (flame.current) {
      flame.current.visible = left > 0.001;
      flame.current.scale.setScalar(
        fuel === "gas" ? 1 : 0.45 + 0.55 * Math.cbrt(left)
      );
    }
    swell.current?.scale.setScalar(radius);
    hose.current?.scale.set(1, DUCT.drop - neckOf(radius), 1);
  });

  return (
    <group>
      <mesh castShadow position={[DISH.at, 0, 0]} receiveShadow>
        <Turn profile={DISH_OUTLINE} wall={DISH_WALL} />
        <Matter finish="cast" of="iron" />
      </mesh>
      {Arr.map(LEGS, (leg) => (
        <mesh castShadow key={Arr.join(Arr.map(leg[1], String), ":")}>
          <Sweep path={leg} radius={0.007} />
          <Matter finish="cast" of="iron" />
        </mesh>
      ))}
      <group position={[DISH.at, FUEL_FLOOR, 0]} ref={stock}>
        {fuel === "coal" && (
          <Lumps color={ENERGY_COLORS.coalLump} count={9} size={0.05} />
        )}
        {fuel === "oil" && (
          <mesh>
            <Turn profile={POOL} />
            <Matter color={ENERGY_COLORS.dieselFuel} of="liquid" />
          </mesh>
        )}
      </group>
      {fuel === "gas" && (
        <group>
          <mesh castShadow position={CYLINDER.at}>
            <Turn profile={CYLINDER_OUTLINE} />
            <Matter color={KITCHEN_COLORS.bottle} of="enamel" />
          </mesh>
          <mesh castShadow>
            <Sweep path={GAS_HOSE} radius={0.007} />
            <Matter of="rubber" />
          </mesh>
          <RoundedBox
            args={[0.07, 0.012, 0.07]}
            castShadow
            position={[DISH.at, FUEL_FLOOR + 0.006, 0]}
            radius={0.004}
            smoothness={2}
          >
            <Matter finish="cast" of="brass" />
          </RoundedBox>
        </group>
      )}
      <group
        position={[DISH.at, FUEL_FLOOR + (fuel === "gas" ? 0.012 : 0.03), 0]}
        ref={flame}
      >
        {fuel === "gas" ? (
          <Burner count={10} radius={0.03}>
            <Flame color={ENERGY_COLORS.biogasFlame} tall={0.07} wide={0.017} />
          </Burner>
        ) : (
          <Flame color={ENERGY_COLORS.gasFlame} tall={0.24} wide={0.13} />
        )}
      </group>
      <mesh position={[DISH.at, 0, 0]} renderOrder={2}>
        <Turn profile={HOOD_OUTLINE} />
        <Borosilicate />
      </mesh>
      <mesh castShadow>
        <Sweep path={DUCT_PATH} radius={DUCT.radius} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      {Arr.map(POSTS, (post) => (
        <group key={Arr.join(Arr.map(post.points[0], String), ":")}>
          <mesh castShadow>
            <Sweep path={post} radius={POST_RADIUS} />
            <Matter finish="brushed" of="steel" />
          </mesh>
          <RoundedBox
            args={[0.2, 0.012, 0.2]}
            castShadow
            position={[post.points[0][0], 0.006, post.points[0][2]]}
            radius={0.004}
            receiveShadow
            smoothness={2}
          >
            <Matter finish="cast" of="iron" />
          </RoundedBox>
        </group>
      ))}
      <group position={[BAG_AT, DUCT.drop, 0]} ref={hose}>
        <mesh castShadow>
          <Sweep ends="open" path={HOSE_PATH} radius={HOSE} />
          <Matter of="rubber" />
        </mesh>
      </group>
      <group position={[BAG_AT, 0, 0]} ref={swell}>
        <mesh castShadow receiveShadow>
          <Turn profile={BAG} />
          <Matter color={bag} of="rubber" />
        </mesh>
      </group>
    </group>
  );
}
