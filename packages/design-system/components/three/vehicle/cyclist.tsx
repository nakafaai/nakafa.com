import { useFrame } from "@react-three/fiber";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { jointAt } from "@repo/design-system/components/three/vehicle/joint";
import { STREET_COLORS } from "@repo/design-system/lib/material/street";
import { Array as Arr, Schema } from "effect";
import { useLayoutEffect, useRef } from "react";
import type { Group, InstancedMesh } from "three";
import { Matrix4, Quaternion, Vector3 } from "three";

/** A place on the bicycle or its rider, in metres. */
type Place = readonly [number, number, number];

/** The colours of the bicycle and its rider, as a camera sees them in daylight. */
const COLORS = {
  frame: STREET_COLORS.bikeFrame,
  helmet: STREET_COLORS.helmet,
  jersey: STREET_COLORS.jersey,
  shoe: STREET_COLORS.shoe,
  shorts: STREET_COLORS.shorts,
  skin: STREET_COLORS.skin,
  tyre: STREET_COLORS.tyre,
} as const;

/** The outer radius of a tyre, a 700C wheel with a 35 mm tyre, in metres. */
const WHEEL_RADIUS = 0.34;

/** How thick the tyre's tube is, as a radius, in metres. */
const TYRE = 0.017;

/** Where the axles and the bottom bracket stand, the bicycle facing +x with the ground under its pedals at y = 0. */
const REAR: Place = [-0.41, WHEEL_RADIUS, 0];
const FRONT: Place = [0.6, WHEEL_RADIUS, 0];
const CRANK: Place = [0, 0.28, 0];

/** The joints of the frame: the top of the seat tube and both ends of the head tube. */
const SEAT: Place = [-0.13, 0.8, 0];
const HEAD_TOP: Place = [0.46, 0.84, 0];
const HEAD_FOOT: Place = [0.5, 0.7, 0];

/** A place on the bicycle or its rider, as a schema the parts below are checked against. */
const PlaceSchema = Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]);

/** One tube of the frame: its name, its two ends and its radius. */
const TubeSchema = Schema.Struct({
  from: PlaceSchema,
  name: Schema.String,
  radius: Schema.Finite,
  to: PlaceSchema,
});
type Tube = typeof TubeSchema.Type;

/** The tubes of a diamond frame: each its two ends and its radius. */
const TUBES: readonly Tube[] = [
  { from: CRANK, name: "seat", radius: 0.016, to: SEAT },
  { from: SEAT, name: "top", radius: 0.015, to: HEAD_TOP },
  { from: CRANK, name: "down", radius: 0.019, to: HEAD_FOOT },
  { from: HEAD_FOOT, name: "head", radius: 0.02, to: HEAD_TOP },
  ...Arr.flatMap([1, -1], (side): readonly Tube[] => [
    {
      from: CRANK,
      name: `chain${side}`,
      radius: 0.01,
      to: [REAR[0], REAR[1], side * 0.065],
    },
    {
      from: [SEAT[0], SEAT[1] - 0.03, 0],
      name: `stay${side}`,
      radius: 0.009,
      to: [REAR[0], REAR[1], side * 0.065],
    },
    {
      from: HEAD_FOOT,
      name: `fork${side}`,
      radius: 0.011,
      to: [FRONT[0], FRONT[1], side * 0.05],
    },
  ]),
];

/** A tyre's section turned about the axle: a round tube at the wheel's rim. */
const TYRE_RING = Arr.makeBy(17, (index) => {
  const angle = -Math.PI / 2 + (index / 16) * 2 * Math.PI;
  return [
    WHEEL_RADIUS - TYRE + TYRE * Math.cos(angle),
    TYRE * Math.sin(angle),
  ] as const;
});

/** The rim inside the tyre: a shallow aluminium channel. */
const RIM = [
  [WHEEL_RADIUS - TYRE * 2.6, -0.01],
  [WHEEL_RADIUS - TYRE * 1.4, -0.011],
  [WHEEL_RADIUS - TYRE * 1.4, 0.011],
  [WHEEL_RADIUS - TYRE * 2.6, 0.01],
  [WHEEL_RADIUS - TYRE * 2.6, -0.01],
] as const;

/** The hub on the axle. */
const HUB = [
  [0, -0.05],
  [0.02, -0.05],
  [0.016, -0.03],
  [0.016, 0.03],
  [0.02, 0.05],
  [0, 0.05],
] as const;

/** One spoke, one metre long, scaled to run from the hub to the rim. */
const SPOKE = [
  [0, 0],
  [0.0011, 0],
  [0.0011, 1],
  [0, 1],
] as const;

/** How many spokes each wheel has, and how long each one is. */
const SPOKES = 16;
const SPOKE_LENGTH = WHEEL_RADIUS - TYRE * 2.6 - 0.016;

/** The saddle, turned and then stretched along the bicycle. */
const SADDLE = [
  [0, 0],
  [0.05, 0.004],
  [0.062, 0.026],
  [0.05, 0.042],
  [0, 0.046],
] as const;

/** The rider's trunk from the saddle to the neck, as half-widths at heights. */
const TRUNK = [
  [0, 0],
  [0.12, 0.01],
  [0.165, 0.08],
  [0.15, 0.22],
  [0.18, 0.4],
  [0.19, 0.48],
  [0.14, 0.54],
  [0.06, 0.58],
  [0.052, 0.66],
] as const;

/** The head from the chin to the crown, and the helmet over it. */
const HEAD = [
  [0, 0],
  [0.045, 0.007],
  [0.074, 0.045],
  [0.088, 0.1],
  [0.093, 0.155],
  [0.084, 0.205],
  [0.055, 0.237],
  [0, 0.248],
] as const;
const HELMET = [
  [0.1, 0.13],
  [0.112, 0.17],
  [0.1, 0.23],
  [0.06, 0.268],
  [0, 0.28],
] as const;

/** How far the rider leans forward from upright to reach the bars, in radians. */
const LEAN = 0.72;

/** Where the rider sits, and how far along the trunk the shoulders and the neck lie. */
const HIP: Place = [-0.14, 0.955, 0];
const SHOULDER = 0.5;
const NECK = 0.62;

/** The lengths of the limbs' bones, in metres. */
const THIGH = 0.43;
const SHIN = 0.44;
const UPPER_ARM = 0.3;
const FOREARM = 0.28;

/** A point along the leaning trunk, at `along` metres from the hip and `side` across. */
function trunkAt(along: number, side: number): Place {
  return [
    HIP[0] + Math.sin(LEAN) * along,
    HIP[1] + Math.cos(LEAN) * along,
    side,
  ];
}

/** One bone of the rider: its name, its two ends, how it tapers from `thick` to `thin`, and what covers it. */
const BoneSchema = Schema.Struct({
  color: Schema.String,
  from: PlaceSchema,
  name: Schema.String,
  thick: Schema.Finite,
  thin: Schema.Finite,
  to: PlaceSchema,
});
type Bone = typeof BoneSchema.Type;

/** The rider's limbs, from joint to joint: a coasting rider, cranks level, hands on the bars. */
const LIMBS = Arr.flatMap([1, -1] as const, (side): readonly Bone[] => {
  const hip: Place = [HIP[0], HIP[1] - 0.02, side * 0.09];
  const ankle: Place = [side * 0.15 - 0.02, 0.37, side * 0.115];
  const knee = jointAt(hip, ankle, THIGH, SHIN, [1, 0.25, side * 0.05]);
  const shoulder = trunkAt(SHOULDER, side * 0.17);
  const hand: Place = [0.43, 0.965, side * 0.24];
  const elbow = jointAt(shoulder, hand, UPPER_ARM, FOREARM, [-0.1, -0.2, side]);
  return [
    {
      color: COLORS.shorts,
      from: hip,
      name: `thigh${side}`,
      thick: 0.075,
      thin: 0.055,
      to: knee,
    },
    {
      color: COLORS.skin,
      from: knee,
      name: `shin${side}`,
      thick: 0.052,
      thin: 0.036,
      to: ankle,
    },
    {
      color: COLORS.shoe,
      from: [ankle[0] - 0.05, ankle[1] - 0.05, ankle[2]],
      name: `shoe${side}`,
      thick: 0.042,
      thin: 0.036,
      to: [ankle[0] + 0.14, ankle[1] - 0.07, ankle[2]],
    },
    {
      color: COLORS.jersey,
      from: shoulder,
      name: `arm${side}`,
      thick: 0.05,
      thin: 0.042,
      to: elbow,
    },
    {
      color: COLORS.skin,
      from: elbow,
      name: `forearm${side}`,
      thick: 0.038,
      thin: 0.028,
      to: hand,
    },
  ];
});

/** The scratch of the spokes' matrices, laid out once. */
const SPOT = new Matrix4();
const TURN = new Quaternion();
const AXIS = new Vector3(0, 0, 1);
const PLACE = new Vector3();
const SIZE = new Vector3(1, SPOKE_LENGTH, 1);

/** One wheel at its axle, spun by its parent: tyre, rim, hub and spokes, the axle along z. */
function Wheel() {
  const spokes = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = spokes.current;
    if (mesh === null) {
      return;
    }
    for (let index = 0; index < SPOKES; index += 1) {
      const angle = (index / SPOKES) * 2 * Math.PI;
      const side = index % 2 === 0 ? 0.035 : -0.035;
      TURN.setFromAxisAngle(AXIS, angle);
      PLACE.set(-Math.sin(angle) * 0.016, Math.cos(angle) * 0.016, side);
      mesh.setMatrixAt(index, SPOT.compose(PLACE, TURN, SIZE));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  return (
    <group>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow receiveShadow>
          <Turn profile={TYRE_RING} />
          <Matter color={COLORS.tyre} of="rubber" />
        </mesh>
        <mesh castShadow>
          <Turn profile={RIM} />
          <Matter finish="brushed" of="aluminium" />
        </mesh>
        <mesh castShadow>
          <Turn profile={HUB} />
          <Matter finish="machined" of="aluminium" />
        </mesh>
      </group>
      <instancedMesh
        args={[undefined, undefined, SPOKES]}
        castShadow
        ref={spokes}
      >
        <Turn profile={SPOKE} />
        <Matter finish="polished" of="steel" />
      </instancedMesh>
    </group>
  );
}

/**
 * A city bicycle and its rider at real size, in metres, facing +x with the
 * ground at y = 0 under the pedals: a painted diamond frame, two spoked
 * 700C wheels that roll as far as the bicycle has gone, a saddle, flat bars,
 * a level crank, and a rider in a jersey and a helmet, leaning to the bars
 * as a commuter does while coasting.
 *
 * @param rolled - Getter for how far the bicycle has rolled, in metres, which turns its wheels
 */
export function Cyclist({ rolled }: { readonly rolled: () => number }) {
  const rear = useRef<Group>(null);
  const front = useRef<Group>(null);

  useFrame(() => {
    const angle = -rolled() / WHEEL_RADIUS;
    rear.current?.rotation.set(0, 0, angle);
    front.current?.rotation.set(0, 0, angle);
  });

  return (
    <group>
      <group position={REAR} ref={rear}>
        <Wheel />
      </group>
      <group position={FRONT} ref={front}>
        <Wheel />
      </group>
      {Arr.map(TUBES, (tube) => (
        <mesh castShadow key={tube.name}>
          <Sweep path={[tube.from, tube.to]} radius={tube.radius} />
          <Matter color={COLORS.frame} of="enamel" />
        </mesh>
      ))}
      <mesh castShadow>
        <Sweep ends="round" path={[SEAT, [-0.16, 0.91, 0]]} radius={0.0135} />
        <Matter finish="polished" of="aluminium" />
      </mesh>
      <mesh castShadow position={[-0.15, 0.905, 0]} scale={[2.3, 1, 1]}>
        <Turn profile={SADDLE} />
        <Matter color={COLORS.tyre} of="plastic" />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="round"
          path={[HEAD_TOP, [0.45, 0.955, 0]]}
          radius={0.014}
        />
        <Matter finish="polished" of="aluminium" />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="round"
          path={{
            bend: 0.05,
            kind: "route",
            points: [
              [0.43, 0.965, -0.28],
              [0.45, 0.96, 0],
              [0.43, 0.965, 0.28],
            ],
          }}
          radius={0.011}
        />
        <Matter finish="brushed" of="aluminium" />
      </mesh>
      <group position={CRANK}>
        <mesh castShadow position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <Turn
            profile={[
              [0, -0.003],
              [0.1, -0.003],
              [0.1, 0.003],
              [0, 0.003],
            ]}
          />
          <Matter finish="machined" of="steel" />
        </mesh>
        {Arr.map([1, -1] as const, (side) => (
          <mesh castShadow key={side}>
            <Sweep
              ends="round"
              path={[
                [0, 0, side * 0.075],
                [side * 0.17, 0, side * 0.085],
                [side * 0.17, 0, side * 0.14],
              ]}
              radius={0.009}
            />
            <Matter finish="brushed" of="aluminium" />
          </mesh>
        ))}
      </group>
      <group position={HIP} rotation={[0, 0, -LEAN]}>
        <mesh castShadow scale={[0.62, 1, 1]}>
          <Turn profile={TRUNK} />
          <Matter color={COLORS.jersey} of="cloth" />
        </mesh>
      </group>
      <group position={trunkAt(NECK, 0)} rotation={[0, 0, -0.25]}>
        <mesh castShadow scale={[1.06, 1, 0.9]}>
          <Turn profile={HEAD} />
          <SurfaceMaterial
            color={COLORS.skin}
            roughness={0.8}
            surface="tissue"
          />
        </mesh>
        <mesh castShadow scale={[1.1, 1, 0.95]}>
          <Turn profile={HELMET} />
          <Matter color={COLORS.helmet} of="plastic" />
        </mesh>
      </group>
      {Arr.map(LIMBS, (limb) => (
        <mesh castShadow key={limb.name}>
          <Sweep
            ends="round"
            path={[limb.from, limb.to]}
            radius={[
              [0, limb.thick],
              [1, limb.thin],
            ]}
          />
          {limb.color === COLORS.skin ? (
            <SurfaceMaterial
              color={COLORS.skin}
              roughness={0.8}
              surface="tissue"
            />
          ) : (
            <Matter color={limb.color} of="cloth" />
          )}
        </mesh>
      ))}
    </group>
  );
}
