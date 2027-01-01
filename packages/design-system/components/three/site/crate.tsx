import { RoundedBox } from "@react-three/drei";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { PrintFace } from "@repo/design-system/components/three/print/layer";
import { words } from "@repo/design-system/components/three/print/sheet";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { SITE_COLORS } from "@repo/design-system/lib/material/site";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** The crate's side and the square section of the battens along its edges, in metres. */
const SIDE = 0.46;
const BATTEN = 0.045;

/** How high over the crate's lid the four legs of its sling meet at the hook. */
export const SLING = 0.34;

/** The twelve battens along the crate's edges: where each one's middle is and how long it is along x, y and z. */
const BATTENS = Arr.flatMap([-1, 1] as const, (a) =>
  Arr.flatMap(
    [-1, 1] as const,
    (b) =>
      [
        {
          at: [
            0,
            SIDE / 2 + a * (SIDE / 2 - BATTEN / 2),
            b * (SIDE / 2 - BATTEN / 2),
          ],
          size: [SIDE, BATTEN, BATTEN],
        },
        {
          at: [
            a * (SIDE / 2 - BATTEN / 2),
            SIDE / 2,
            b * (SIDE / 2 - BATTEN / 2),
          ],
          size: [BATTEN, SIDE - BATTEN * 2, BATTEN],
        },
        {
          at: [
            a * (SIDE / 2 - BATTEN / 2),
            SIDE / 2 + b * (SIDE / 2 - BATTEN / 2),
            0,
          ],
          size: [BATTEN, BATTEN, SIDE - BATTEN * 2],
        },
      ] as const
  )
);

/**
 * A packing crate of sawn pine standing on y = 0: boarded sides framed by a
 * batten along every edge, its mass stencilled on the face toward +z, and a
 * four-leg steel sling from its top corners to a hook `SLING` metres over
 * its lid, where a hoist's rope takes it.
 *
 * @example
 * <Crate stencil="20 kg" />
 *
 * @param stencil - What is stencilled on the crate's face, such as its mass
 */
export function Crate({ stencil }: { readonly stencil: string }) {
  const face = useMemo(
    () => ({
      height: SIDE * 0.4,
      marks: [
        words({
          at: [0, 0],
          ink: SITE_COLORS.stencil,
          size: SIDE * 0.16,
          text: stencil,
        }),
      ],
      width: SIDE * 0.8,
    }),
    [stencil]
  );
  const legs = useMemo(
    () =>
      Arr.map(
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ] as const,
        ([x, z]) =>
          [
            [x * (SIDE / 2 - BATTEN), SIDE, z * (SIDE / 2 - BATTEN)],
            [0, SIDE + SLING, 0],
          ] as const
      ),
    []
  );

  return (
    <group>
      <RoundedBox
        args={[SIDE - 0.01, SIDE - 0.01, SIDE - 0.01]}
        castShadow
        position={[0, SIDE / 2, 0]}
        radius={0.004}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          color={SITE_COLORS.pine}
          repeat={[2, 2]}
          roughness={0.85}
          surface="planks"
        />
      </RoundedBox>
      {Arr.map(BATTENS, (batten) => (
        <RoundedBox
          args={[...batten.size]}
          castShadow
          key={Arr.join(Arr.map(batten.at, String), ":")}
          position={batten.at}
          radius={0.005}
          receiveShadow
          smoothness={2}
        >
          <Matter of="beech" />
        </RoundedBox>
      ))}
      <group position={[0, SIDE / 2, SIDE / 2 + 0.0005]}>
        <PrintFace sheet={face} stock="ink" />
      </group>
      {Arr.map(legs, (leg) => (
        <mesh castShadow key={Arr.join(Arr.map(leg[0], String), ":")}>
          <Sweep path={leg} radius={0.004} />
          <Matter finish="brushed" of="steel" />
        </mesh>
      ))}
    </group>
  );
}
