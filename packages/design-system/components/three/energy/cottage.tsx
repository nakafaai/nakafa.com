import { RoundedBox } from "@react-three/drei";
import {
  BOARD,
  EAVE,
  GABLE,
  HOUSE,
  HOUSES,
  PITCH,
  SLOPE,
} from "@repo/design-system/components/three/energy/hamlet";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr, Option } from "effect";
import { useEffect, useMemo } from "react";
import type { BufferGeometry } from "three";
import { ExtrudeGeometry, Shape } from "three";

/** How thick the roof's sheets are. */
const SHEET = 0.003;

/** The two windows either side of the door, as x along the front. */
const WINDOWS = [-0.021, 0.021] as const;

/** The house's walls and gables, extruded from front to back about z = 0. */
function useWalls() {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(GABLE[0][0], GABLE[0][1]);
    for (const [x, y] of Arr.drop(GABLE, 1)) {
      shape.lineTo(x, y);
    }
    shape.closePath();
    const walls = new ExtrudeGeometry(shape, {
      bevelEnabled: false,
      depth: HOUSE.deep,
    });
    walls.translate(0, 0, -HOUSE.deep / 2);
    return walls;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** One house: plastered walls, a tiled roof of two slopes, a door, and two windows lit or dark. */
function Cottage({
  lit,
  walls,
}: {
  readonly lit: boolean;
  readonly walls: BufferGeometry;
}) {
  const reach = Math.cos(PITCH) * (SLOPE / 2 - EAVE);
  const drop = Math.sin(PITCH) * (SLOPE / 2 - EAVE);
  const lift = SHEET / 2 / Math.cos(PITCH);

  return (
    <group>
      <mesh castShadow geometry={walls} receiveShadow>
        <SurfaceMaterial
          color={ENERGY_COLORS.wallPlaster}
          repeat={[1, 1]}
          roughness={0.92}
          surface="concrete"
        />
      </mesh>
      {Arr.map([-1, 1] as const, (side) => (
        <RoundedBox
          args={[SLOPE, SHEET, HOUSE.deep + EAVE * 2]}
          castShadow
          key={side}
          position={[side * reach, HOUSE.ridge - drop + lift, 0]}
          radius={0.001}
          receiveShadow
          rotation={[0, 0, -side * PITCH]}
          smoothness={2}
        >
          <Matter color={TOWN_COLORS.roofTerracotta} of="ceramic" />
        </RoundedBox>
      ))}
      <RoundedBox
        args={[0.012, 0.026, 0.002]}
        position={[0, 0.013, HOUSE.deep / 2]}
        radius={0.0006}
        smoothness={2}
      >
        <Matter of="oak" />
      </RoundedBox>
      {Arr.map(WINDOWS, (x) => (
        <RoundedBox
          args={[0.011, 0.011, 0.0016]}
          key={x}
          position={[x, 0.024, HOUSE.deep / 2]}
          radius={0.0005}
          smoothness={2}
        >
          <Matter
            color={lit ? ENERGY_COLORS.windowGlow : getColor("ZINC", 900)}
            glow={lit ? 1.4 : 0}
            of="light"
          />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * A model village at 1 : 200 on its walnut base board, the board's top on
 * y = 0 and a lawn over it: two rows of plastered houses with tiled roofs
 * facing the reader, each with its windows lit or dark as `lights` says.
 *
 * @example
 * <Hamlet lights={[true, false, true, true, true, true, false, true, true, true]} />
 *
 * @param lights - Whether each house's lights are on, in the village's order
 */
export function Hamlet({ lights }: { readonly lights: readonly boolean[] }) {
  const walls = useWalls();

  return (
    <group>
      <RoundedBox
        args={[BOARD.long, BOARD.thick, BOARD.deep]}
        castShadow
        position={[0, -BOARD.thick / 2 - 0.004, 0]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <Matter of="walnut" />
      </RoundedBox>
      <RoundedBox
        args={[BOARD.long - 0.016, 0.008, BOARD.deep - 0.016]}
        position={[0, -0.004, 0]}
        radius={0.002}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          color={ROAD_COLORS.grass}
          repeat={[12, 6]}
          roughness={0.9}
          surface="grass"
        />
      </RoundedBox>
      {Arr.map(HOUSES, (at, index) => (
        <group key={Arr.join(Arr.map(at, String), ":")} position={at}>
          <Cottage
            lit={Option.getOrElse(Arr.get(lights, index), () => false)}
            walls={walls}
          />
        </group>
      ))}
    </group>
  );
}
