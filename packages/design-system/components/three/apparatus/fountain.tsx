import { useFrame, useThree } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { Turn } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { Strake } from "@repo/design-system/components/three/vessel/strake";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { HOSE_COLORS } from "@repo/design-system/lib/material/hose";
import { Array as Arr } from "effect";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { Matrix4, Quaternion, Vector3 } from "three";

/** How many drops are in the air at once. */
const DROPS = 420;

/** How many drops the stream throws up where it lands. */
const SPLASHES = 36;

/** Simulated seconds per wall second, so single drops can be followed. */
const PLAY_RATE = 0.5;

/** The axis a drop is turned about to lie along its path. */
const ACROSS = new Vector3(0, 0, 1);

/** The collar set flush in the lawn around the ball, as radius and height in metres. */
const COLLAR = [
  [0.043, 0],
  [0.046, 0.012],
  [0.06, 0.014],
  [0.088, 0.01],
  [0.094, 0.003],
  [0.094, 0],
] as const;

/** The jet tube's outline from the ball out to its lip, as radius and place along it, in metres. */
const TUBE = [
  [0.016, 0.03],
  [0.016, 0.07],
  [0.019, 0.074],
  [0.019, 0.092],
  [0.013, 0.1],
  [0.009, 0.1],
] as const;

/** The hose lying on the lawn, from the collar's inlet away behind it. */
const HOSE = [
  [-0.14, 0.02, 0],
  [-0.3, 0.014, 0.02],
  [-0.7, 0.013, 0.22],
  [-1.2, 0.013, 0.16],
  [-1.7, 0.013, -0.2],
  [-2.3, 0.013, -0.24],
  [-3, 0.013, 0.3],
  [-4.2, 0.013, 0.5],
] as const;

/**
 * A swivel jet set flush in the lawn: a cast collar, a brass ball that
 * turns in it, and a short brass tube that throws the water, fed by a
 * garden hose. The ball's middle is at the origin, level with the lawn, so
 * the jet leaves from the same place at every tilt, and the tube points
 * along +x raised by `tilt`.
 *
 * @param tilt - How far the tube is raised from the lawn, in radians
 */
export function SwivelJet({ tilt }: { readonly tilt: number }) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={COLLAR} />
        <SurfaceMaterial
          color={HOSE_COLORS.body}
          metalness={0.6}
          repeat={[3, 1]}
          roughness={0.55}
          surface="cast"
        />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.042, 40, 28]} />
        <SurfaceMaterial
          color={HOSE_COLORS.brass}
          metalness={0.95}
          repeat={[2, 2]}
          roughness={0.28}
          surface="brushed"
        />
      </mesh>
      <mesh castShadow rotation={[0, 0, tilt - Math.PI / 2]}>
        <Turn profile={TUBE} />
        <SurfaceMaterial
          color={HOSE_COLORS.brass}
          metalness={0.95}
          repeat={[2, 2]}
          roughness={0.25}
          surface="brushed"
        />
      </mesh>
      <mesh
        castShadow
        position={[-0.115, 0.02, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.06, 24]} />
        <SurfaceMaterial
          color={HOSE_COLORS.brass}
          metalness={0.95}
          repeat={[6, 1]}
          roughness={0.35}
          surface="knurl"
        />
      </mesh>
      <CameraBounds exclude>
        <Strake
          color={HOSE_COLORS.hose}
          points={HOSE}
          radius={0.013}
          surface="rubber"
        />
      </CameraBounds>
    </group>
  );
}

/**
 * A marking peg driven into the lawn: a turned wooden stake with a painted
 * band at its head, standing on the origin.
 */
export function LawnPeg() {
  return (
    <group>
      <mesh castShadow position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.012, 0.009, 0.18, 14]} />
        <SurfaceMaterial
          color={HOSE_COLORS.pegWood}
          repeat={[1, 2]}
          roughness={0.8}
          surface="wood"
        />
      </mesh>
      <mesh castShadow position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.013, 0.013, 0.045, 14]} />
        <SurfaceMaterial
          color={HOSE_COLORS.pegBand}
          repeat={[1, 1]}
          roughness={0.5}
          surface="paint"
        />
      </mesh>
    </group>
  );
}

/** Updates all drop and splash matrices for the current phase without per-frame allocations. */
function placeWater(
  stream: InstancedMesh,
  crown: InstancedMesh,
  scatter: Float32Array,
  pen: {
    readonly matrix: Matrix4;
    readonly place: Vector3;
    readonly size: Vector3;
    readonly turn: Quaternion;
  },
  params: {
    readonly clock: number;
    readonly flight: number;
    readonly gravity: number;
    readonly range: number;
    readonly speed: number;
    readonly tilt: number;
  }
) {
  const along = params.speed * Math.cos(params.tilt);
  const up = params.speed * Math.sin(params.tilt);
  for (let drop = 0; drop < DROPS; drop += 1) {
    const age = ((drop / DROPS) * params.flight + params.clock) % params.flight;
    const spread = 0.09 * age;
    pen.place.set(
      along * age + (scatter[drop * 2] ?? 0) * spread,
      up * age - 0.5 * params.gravity * age * age,
      (scatter[drop * 2 + 1] ?? 0) * spread
    );
    pen.turn.setFromAxisAngle(
      ACROSS,
      Math.atan2(up - params.gravity * age, along)
    );
    pen.size.set(2.8 - (1.4 * age) / params.flight, 1, 1);
    stream.setMatrixAt(drop, pen.matrix.compose(pen.place, pen.turn, pen.size));
  }
  stream.instanceMatrix.needsUpdate = true;
  pen.turn.identity();
  for (let splash = 0; splash < SPLASHES; splash += 1) {
    const life = (params.clock * 2.6 + splash / SPLASHES) % 1;
    const around = splash * 2.399;
    const out = 0.04 + 0.34 * life * (0.5 + (splash % 5) / 6);
    const size = 0.9 - 0.6 * life;
    pen.place.set(
      params.range + out * Math.cos(around),
      0.02 + 0.5 * life * (1 - life),
      out * Math.sin(around)
    );
    pen.size.set(size, size, size);
    crown.setMatrixAt(
      splash,
      pen.matrix.compose(pen.place, pen.turn, pen.size)
    );
  }
  crown.instanceMatrix.needsUpdate = true;
}

/**
 * Parabolic water stream, landing splash crown, and damp patch on the lawn,
 * driven by instanced droplets with zero per-frame allocations.
 */
export function WaterStream({
  flight,
  gravity,
  range,
  speed,
  tilt,
}: {
  readonly flight: number;
  readonly gravity: number;
  readonly range: number;
  readonly speed: number;
  readonly tilt: number;
}) {
  const playing = useVisualScene((card) => card.playing, true);
  const invalidate = useThree((state) => state.invalidate);
  const drops = useRef<InstancedMesh>(null);
  const splashes = useRef<InstancedMesh>(null);
  const clock = useRef(0);
  const pen = useMemo(
    () => ({
      matrix: new Matrix4(),
      place: new Vector3(),
      size: new Vector3(),
      turn: new Quaternion(),
    }),
    []
  );
  const scatter = useMemo(
    () =>
      Float32Array.from(
        Arr.flatMap(Arr.range(0, DROPS - 1), (drop) => [
          chanceAt(drop, 7, 31) - 0.5,
          chanceAt(drop, 11, 37) - 0.5,
        ])
      ),
    []
  );

  useLayoutEffect(() => {
    if (drops.current !== null && splashes.current !== null) {
      placeWater(drops.current, splashes.current, scatter, pen, {
        clock: clock.current,
        flight,
        gravity,
        range,
        speed,
        tilt,
      });
      invalidate();
    }
  }, [flight, gravity, invalidate, pen, range, scatter, speed, tilt]);

  useVisualStop(() => {
    clock.current = 0;
    if (drops.current !== null && splashes.current !== null) {
      placeWater(drops.current, splashes.current, scatter, pen, {
        clock: 0,
        flight,
        gravity,
        range,
        speed,
        tilt,
      });
    }
    invalidate();
  });

  useFrame((_, delta) => {
    if (!(playing && drops.current !== null && splashes.current !== null)) {
      return;
    }
    clock.current += simulationStep(delta) * PLAY_RATE;
    placeWater(drops.current, splashes.current, scatter, pen, {
      clock: clock.current,
      flight,
      gravity,
      range,
      speed,
      tilt,
    });
  });

  return (
    <group>
      <instancedMesh
        args={[undefined, undefined, DROPS]}
        castShadow
        frustumCulled={false}
        ref={drops}
      >
        <sphereGeometry args={[0.017, 10, 8]} />
        <meshPhysicalMaterial
          clearcoat={1}
          clearcoatRoughness={0.05}
          color={HOSE_COLORS.water}
          envMapIntensity={1.6}
          opacity={0.86}
          roughness={0.06}
          transparent
        />
      </instancedMesh>
      <instancedMesh
        args={[undefined, undefined, SPLASHES]}
        frustumCulled={false}
        ref={splashes}
      >
        <sphereGeometry args={[0.014, 8, 6]} />
        <meshPhysicalMaterial
          clearcoat={1}
          clearcoatRoughness={0.05}
          color={HOSE_COLORS.water}
          envMapIntensity={1.6}
          opacity={0.8}
          roughness={0.06}
          transparent
        />
      </instancedMesh>
      <CameraBounds exclude>
        <mesh
          position={[range, 0.006, 0]}
          receiveShadow
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.44, 40]} />
          <meshStandardMaterial
            color={HOSE_COLORS.wet}
            depthWrite={false}
            opacity={0.5}
            roughness={0.12}
            transparent
          />
        </mesh>
      </CameraBounds>
    </group>
  );
}
