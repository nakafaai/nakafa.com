import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import {
  BED,
  BOARD,
  DAM,
  DOWNSTREAM,
  HOUSE,
  PENSTOCK,
  PIPE,
  parcelAt,
  surfaceAt,
  UPSTREAM,
} from "@repo/design-system/components/three/energy/hydro";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { HYDRO_COLORS } from "@repo/design-system/lib/material/hydro";
import { Array as Arr } from "effect";
import type { RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { Group, InstancedMesh } from "three";
import { ExtrudeGeometry, Object3D, Shape } from "three";

/** How deep the model's section runs across the river. */
const SPAN = BOARD.deep - 0.012;

/** How many tracer parcels ride the water down the penstock. */
const PARCELS = 9;

/** How many turns a second the turbine makes at the fastest water, at the model's pace. */
const TURNS = 1.6;

/** The object every parcel is placed through, reused so a frame allocates nothing. */
const PLACER = new Object3D();

/** The dam's section extruded across the river, centred on z = 0. */
function useDamBody() {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(DAM[0][0], DAM[0][1]);
    for (const [x, y] of Arr.drop(DAM, 1)) {
      shape.lineTo(x, y);
    }
    shape.closePath();
    const body = new ExtrudeGeometry(shape, {
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.0012,
      bevelThickness: 0.0012,
      depth: SPAN,
    });
    body.translate(0, 0, -SPAN / 2);
    return body;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** A block of water from `from` to `to` along the river, from the bed up to `top`. */
function Water({
  from,
  to,
  top,
}: {
  readonly from: number;
  readonly to: number;
  readonly top: number;
}) {
  return (
    <RoundedBox
      args={[to - from, top - BED, SPAN - 0.004]}
      position={[(from + to) / 2, (BED + top) / 2, 0]}
      radius={0.001}
      renderOrder={1}
      smoothness={2}
    >
      <Matter color={HYDRO_COLORS.water} of="liquid" />
    </RoundedBox>
  );
}

/** The turbine and generator in the powerhouse: a runner on a vertical shaft under a copper-wound generator. */
function Machine({ spin }: { readonly spin: RefObject<Group | null> }) {
  return (
    <group position={[HOUSE.at, HOUSE.turbine, 0.04]}>
      <group ref={spin}>
        <mesh castShadow>
          <Turn
            profile={[
              [0, -0.008],
              [0.016, -0.006],
              [0.02, 0],
              [0.016, 0.006],
              [0.005, 0.008],
              [0.004, 0.05],
              [0, 0.05],
            ]}
          />
          <Matter finish="machined" of="steel" />
        </mesh>
        {Arr.makeBy(9, (blade) => (
          <RoundedBox
            args={[0.017, 0.012, 0.0016]}
            castShadow
            key={blade}
            position={[
              Math.cos((blade / 9) * Math.PI * 2) * 0.012,
              0,
              Math.sin((blade / 9) * Math.PI * 2) * 0.012,
            ]}
            radius={0.0006}
            rotation={[0.5, -(blade / 9) * Math.PI * 2, 0]}
            smoothness={2}
          >
            <Matter finish="polished" of="steel" />
          </RoundedBox>
        ))}
      </group>
      <mesh castShadow position={[0, 0.035, 0]}>
        <Turn
          profile={[
            [0, 0],
            [0.026, 0],
            [0.028, 0.004],
            [0.028, 0.026],
            [0.024, 0.03],
            [0, 0.03],
          ]}
        />
        <Matter finish="wound" of="copper" />
      </mesh>
    </group>
  );
}

/** The powerhouse at the dam's toe: concrete walls and roof, open on its +z side so its machine shows. */
function Powerhouse() {
  const [long, tall, deep] = HOUSE.size;
  const walls = [
    { at: [0, tall / 2, -deep / 2 + 0.004], size: [long, tall, 0.008] },
    { at: [-long / 2 + 0.004, tall / 2, 0], size: [0.008, tall, deep] },
    { at: [long / 2 - 0.004, tall / 2, 0], size: [0.008, tall, deep] },
    { at: [0, tall + 0.004, 0], size: [long + 0.01, 0.008, deep + 0.01] },
  ] as const;
  return (
    <group position={[HOUSE.at, BED, 0.04 - deep / 2 + 0.06]}>
      {Arr.map(walls, (wall) => (
        <RoundedBox
          args={[...wall.size]}
          castShadow
          key={Arr.join(Arr.map(wall.at, String), ":")}
          position={wall.at}
          radius={0.0015}
          receiveShadow
          smoothness={2}
        >
          <SurfaceMaterial
            color={HYDRO_COLORS.concrete}
            repeat={[2, 2]}
            roughness={0.9}
            surface="concrete"
          />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * A cutaway teaching model of a hydropower dam at 1 : 400 on its walnut
 * base board, the board's top on y = 0 and the river flowing toward +x: a
 * concrete gravity dam 108 m high across a rock riverbed, its reservoir
 * held `head` metres over the turbine and cut with it, a clear
 * penstock from an intake low on the upstream face down the downstream face
 * to a turbine and generator in a powerhouse open on the reader's side, and
 * the tailrace beyond. While the card plays, tracer parcels ride the water
 * down the penstock and the turbine turns, both at `pace`, the share of the
 * fastest water's speed this head gives.
 *
 * @example
 * <DamModel head={50} pace={0.7} />
 *
 * @param head - The reservoir's height over the turbine, in metres of the real dam
 * @param pace - How fast the water reaches the turbine, as a share of the fastest
 */
export function DamModel({
  head,
  pace,
}: {
  readonly head: number;
  readonly pace: number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const body = useDamBody();
  const parcels = useRef<InstancedMesh>(null);
  const spin = useRef<Group>(null);
  const clock = useRef(0);
  const surface = surfaceAt(head);

  const place = () => {
    const tracers = parcels.current;
    if (!tracers) {
      return;
    }
    for (let parcel = 0; parcel < PARCELS; parcel += 1) {
      const at = parcelAt((parcel / PARCELS + clock.current * 0.5) % 1);
      PLACER.position.set(at[0], at[1], at[2]);
      PLACER.updateMatrix();
      tracers.setMatrixAt(parcel, PLACER.matrix);
    }
    tracers.instanceMatrix.needsUpdate = true;
    if (spin.current) {
      spin.current.rotation.y = clock.current * TURNS * Math.PI * 2;
    }
  };

  useFrame((_, delta) => {
    if (playing) {
      clock.current += simulationStep(delta) * pace;
    }
    place();
  });

  return (
    <group>
      <RoundedBox
        args={[BOARD.long, BOARD.thick, BOARD.deep]}
        castShadow
        position={[(UPSTREAM + DOWNSTREAM) / 2, -BOARD.thick / 2, 0]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <Matter of="walnut" />
      </RoundedBox>
      <RoundedBox
        args={[BOARD.long - 0.01, BED, SPAN]}
        castShadow
        position={[(UPSTREAM + DOWNSTREAM) / 2, BED / 2, 0]}
        radius={0.002}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          bump={1}
          color={HYDRO_COLORS.rock}
          repeat={[6, 1]}
          roughness={0.95}
          surface="stone"
        />
      </RoundedBox>
      <mesh castShadow geometry={body} receiveShadow>
        <SurfaceMaterial
          color={HYDRO_COLORS.concrete}
          repeat={[4, 4]}
          roughness={0.9}
          surface="concrete"
        />
      </mesh>
      <Water from={UPSTREAM + 0.008} to={-0.0005} top={surface} />
      <Water
        from={HOUSE.at + HOUSE.size[0] / 2}
        to={DOWNSTREAM - 0.008}
        top={BED + 0.01}
      />
      <mesh castShadow renderOrder={2}>
        <Sweep ends="open" path={PENSTOCK} radius={PIPE} />
        <Matter of="glass" />
      </mesh>
      <mesh renderOrder={1}>
        <Sweep path={PENSTOCK} radius={PIPE * 0.8} />
        <Matter color={HYDRO_COLORS.water} of="liquid" />
      </mesh>
      <instancedMesh
        args={[undefined, undefined, PARCELS]}
        frustumCulled={false}
        ref={parcels}
        renderOrder={3}
      >
        <sphereGeometry args={[PIPE * 0.55, 12, 8]} />
        <meshBasicMaterial color={HYDRO_COLORS.tracer} toneMapped={false} />
      </instancedMesh>
      <Powerhouse />
      <Machine spin={spin} />
    </group>
  );
}
