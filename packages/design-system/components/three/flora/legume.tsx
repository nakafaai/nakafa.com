import {
  peaMesh,
  valveMesh,
  valvePlace,
} from "@repo/design-system/components/three/flora/pod";
import { solidOf } from "@repo/design-system/components/three/flora/solid";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";

const SEATS = [0.27, 0.48, 0.69] as const;
const STEM = [
  [-0.42, 0.03, -0.06],
  [-0.29, 0.014, -0.034],
  [-0.198, 0.012, 0],
] as const;

/** A developing pea pod in section, still connected to its source by its stalk. */
export function PeaPod() {
  const { tier } = useStage();
  const part = useMemo(() => {
    const rows = tier === "full" ? 33 : 18;
    const valve = {
      bow: 0.035,
      depth: 0.045,
      length: 0.42,
      rows,
      seats: SEATS,
      width: 0.135,
    };
    return {
      skin: solidOf(valveMesh(valve)),
      seeds: Arr.map(SEATS, (seat, index) => {
        const [x, y, z] = valvePlace(valve, seat, 0);
        return {
          seat,
          geometry: solidOf(
            peaMesh({ radius: 0.037, rows, seed: index + 10, wrinkled: false })
          ),
          position: [x, y + 0.038, z] as const,
        };
      }),
    };
  }, [tier]);
  useEffect(
    () => () => {
      part.skin.dispose();
      for (const { geometry } of part.seeds) {
        geometry.dispose();
      }
    },
    [part]
  );
  return (
    <group>
      <mesh castShadow>
        <Sweep path={STEM} radius={0.01} />
        <SurfaceMaterial color={FLORA_COLORS.stemGreen} surface="leaf" />
      </mesh>
      <mesh castShadow geometry={part.skin} receiveShadow>
        <SurfaceMaterial
          color={FLORA_COLORS.leafDeep}
          side={DoubleSide}
          surface="leaf"
        />
      </mesh>
      {Arr.map(part.seeds, ({ geometry, position, seat }) => (
        <mesh
          castShadow
          geometry={geometry}
          key={seat}
          position={position}
          receiveShadow
        >
          <SurfaceMaterial color={FLORA_COLORS.leafYoung} surface="leaf" />
        </mesh>
      ))}
    </group>
  );
}
