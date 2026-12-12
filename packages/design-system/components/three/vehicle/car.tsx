import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Turn } from "@repo/design-system/components/three/form/part";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  AXLES,
  bodyOutline,
  cabinOutline,
  DISH,
  rimOutline,
  TRACK,
  tyreOutline,
  WHEEL,
} from "@repo/design-system/components/three/vehicle/hatch";
import { CAR_COLORS } from "@repo/design-system/lib/material/car";
import { Array as Arr } from "effect";
import { createContext, use, useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { ExtrudeGeometry, Shape } from "three";

/** How far the edges of the body and of the glasshouse are rounded, in metres. */
const ROUND = { body: 0.08, cabin: 0.05 } as const;

/** The black strip along the foot of the windows: how long, how tall, and where its middle stands. */
const BELT = { long: 2.62, middle: -0.54, tall: 0.035, up: 0.975 } as const;

/** The flat of the doors between the sill and the waist: where their seams and handles stand. */
const DOOR = { handle: 0.8, middle: 0.575, tall: 0.59 } as const;

/** Where the door seams cut the side: the front door's leading edge, the B-pillar, and the rear door's trailing edge. */
const SEAMS = [0.86, -0.42, -0.9] as const;

/** Where the door handles stand along the car. */
const HANDLES = [-0.22, -0.74] as const;

/** Each side of the car, as the sign of z. */
const SIDES = [-1, 1] as const;

/** A shape through the points of an outline. */
function shapeOf(points: readonly (readonly [number, number])[]) {
  const shape = new Shape();
  Arr.forEach(points, ([along, up], index) => {
    if (index === 0) {
      shape.moveTo(along, up);
    } else {
      shape.lineTo(along, up);
    }
  });
  shape.closePath();
  return shape;
}

/** A side outline drawn `wide` across, centred on z = 0, with its edges rounded by `round`. */
function useSlab(
  points: readonly (readonly [number, number])[],
  wide: number,
  round: number
) {
  const geometry = useMemo(() => {
    const slab = new ExtrudeGeometry(shapeOf(points), {
      bevelEnabled: true,
      bevelOffset: -round,
      bevelSegments: 5,
      bevelSize: round,
      bevelThickness: round,
      curveSegments: 8,
      depth: wide - round * 2,
    });
    slab.translate(0, 0, -wide / 2 + round);
    slab.computeVertexNormals();
    return slab;
  }, [points, round, wide]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return geometry;
}

/** Deep red metallic paint under a clear coat. */
function Paint() {
  return (
    <SurfaceMaterial
      bump={0.05}
      coat={0.7}
      color={CAR_COLORS.carPaint}
      metalness={0.15}
      roughness={0.3}
      surface="paint"
    />
  );
}

/** Black textured plastic of the bumpers and the mirrors. */
function Trim() {
  return (
    <SurfaceMaterial
      color={CAR_COLORS.grille}
      repeat={[6, 2]}
      roughness={0.7}
      surface="plastic"
    />
  );
}

/** Reads how far the car has driven, for its wheels to turn with. */
const TravelContext = createContext<() => number>(() => 0);

/** The spokes of an alloy rim. */
const SPOKES = [0, 1, 2, 3, 4] as const;

/**
 * One wheel: a tyre round an alloy rim with five spokes across its dish,
 * turning about its axle as the car rolls. Its axle runs along z and its
 * face looks toward `side`, the side of the car it stands on.
 */
function Wheel({ side }: { readonly side: -1 | 1 }) {
  const travel = use(TravelContext);
  const tyre = useMemo(tyreOutline, []);
  const rim = useMemo(rimOutline, []);
  const hub = useRef<Group>(null);
  const spokeLength = WHEEL.radius * 0.6;

  useFrame(() => {
    hub.current?.rotation.set(0, (-side * travel()) / WHEEL.radius, 0);
  });

  return (
    <group rotation={[side > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0]}>
      <group ref={hub}>
        <mesh castShadow receiveShadow>
          <Turn profile={tyre} />
          <SurfaceMaterial
            color={CAR_COLORS.tyre}
            repeat={[24, 1]}
            roughness={0.86}
            surface="rubber"
          />
        </mesh>
        <mesh castShadow>
          <Turn profile={rim} />
          <SurfaceMaterial
            color={CAR_COLORS.rimDark}
            metalness={0.9}
            roughness={0.4}
            surface="brushed"
          />
        </mesh>
        {Arr.map(SPOKES, (spoke) => (
          <group key={spoke} rotation={[0, (spoke * Math.PI * 2) / 5, 0]}>
            <RoundedBox
              args={[spokeLength, 0.026, 0.04]}
              castShadow
              position={[spokeLength / 2, WHEEL.width / 2 - DISH + 0.016, 0]}
              radius={0.008}
              smoothness={2}
            >
              <SurfaceMaterial
                color={CAR_COLORS.rimBright}
                metalness={0.6}
                roughness={0.3}
                surface="machined"
              />
            </RoundedBox>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * A small red five-door hatchback on the road, 4 metres long: a painted
 * body with its wheel arches, a glasshouse of tinted glass under a painted
 * roof, black bumpers and mirrors, head lamps, and tail lamps that light up
 * while it brakes. Its wheels turn with the distance it has driven, read on
 * every frame, so it rolls without drawing the scene again.
 *
 * It is drawn in metres with its middle over the origin, its nose toward
 * +x and its tyres on the road at y = 0.
 *
 * @param travel - Reads how far the car has driven, in metres, backward counted negative
 * @param braking - Reads whether the car is braking
 */
export function Hatchback({
  braking,
  travel,
}: {
  readonly braking: () => boolean;
  readonly travel: () => number;
}) {
  const body = useSlab(useMemo(bodyOutline, []), TRACK.body, ROUND.body);
  const cabin = useSlab(useMemo(cabinOutline, []), TRACK.cabin, ROUND.cabin);
  const lit = useRef<Group>(null);

  useFrame(() => {
    if (lit.current !== null) {
      lit.current.visible = braking();
    }
  });

  return (
    <TravelContext value={travel}>
      <mesh castShadow geometry={body} receiveShadow>
        <Paint />
      </mesh>
      <RoundedBox
        args={[3.5, 0.3, TRACK.body - WHEEL.width * 2 - 0.12]}
        position={[0, 0.36, 0]}
        radius={0.06}
        smoothness={2}
      >
        <Trim />
      </RoundedBox>
      <mesh castShadow geometry={cabin}>
        <SurfaceMaterial
          coat={1}
          color={CAR_COLORS.tintedGlass}
          metalness={0.4}
          roughness={0.06}
          surface="polished"
        />
      </mesh>
      <RoundedBox
        args={[1.42, 0.05, TRACK.cabin + 0.02]}
        castShadow
        position={[-0.58, 1.475, 0]}
        radius={0.02}
        smoothness={3}
      >
        <Paint />
      </RoundedBox>
      <RoundedBox
        args={[0.09, 0.5, TRACK.cabin + 0.012]}
        castShadow
        position={[-0.42, 1.21, 0]}
        radius={0.02}
        smoothness={2}
      >
        <Trim />
      </RoundedBox>
      <RoundedBox
        args={[BELT.long, BELT.tall, TRACK.cabin + 0.03]}
        position={[BELT.middle, BELT.up, 0]}
        radius={0.012}
        smoothness={2}
      >
        <Trim />
      </RoundedBox>
      {Arr.map(SEAMS, (seam) => (
        <mesh key={seam} position={[seam, DOOR.middle, 0]}>
          <boxGeometry args={[0.008, DOOR.tall, TRACK.body + 0.004]} />
          <Trim />
        </mesh>
      ))}
      {Arr.map(HANDLES, (handle) => (
        <RoundedBox
          args={[0.15, 0.028, TRACK.body + 0.024]}
          key={handle}
          position={[handle, DOOR.handle, 0]}
          radius={0.01}
          smoothness={2}
        >
          <Trim />
        </RoundedBox>
      ))}
      {Arr.map([2.0, -2.02], (end) => (
        <RoundedBox
          args={[0.12, 0.2, TRACK.body + 0.02]}
          castShadow
          key={end}
          position={[end, 0.42, 0]}
          radius={0.05}
          smoothness={3}
        >
          <Trim />
        </RoundedBox>
      ))}
      {Arr.map(SIDES, (side) => (
        <group key={side}>
          <RoundedBox
            args={[0.12, 0.09, 0.16]}
            castShadow
            position={[0.62, 1.02, side * (TRACK.body / 2 + 0.06)]}
            radius={0.03}
            smoothness={3}
          >
            <Trim />
          </RoundedBox>
          <RoundedBox
            args={[0.08, 0.09, 0.3]}
            position={[1.97, 0.7, side * 0.55]}
            radius={0.03}
            smoothness={3}
          >
            <SurfaceMaterial
              color={CAR_COLORS.headlightLens}
              glow={CAR_COLORS.headlightGlow}
              roughness={0.1}
              shine={0.4}
              surface="polished"
            />
          </RoundedBox>
          <RoundedBox
            args={[0.06, 0.13, 0.24]}
            position={[-2.0, 0.8, side * 0.6]}
            radius={0.02}
            smoothness={3}
          >
            <SurfaceMaterial
              color={CAR_COLORS.brakeLightLens}
              roughness={0.15}
              surface="polished"
            />
          </RoundedBox>
          {Arr.map(AXLES, (axle) => (
            <group
              key={axle}
              position={[
                axle,
                WHEEL.radius,
                side * (TRACK.body / 2 - WHEEL.width / 2 + 0.02),
              ]}
            >
              <Wheel side={side} />
            </group>
          ))}
        </group>
      ))}
      <group ref={lit} visible={false}>
        {Arr.map(SIDES, (side) => (
          <RoundedBox
            args={[0.064, 0.134, 0.244]}
            key={side}
            position={[-2.0, 0.8, side * 0.6]}
            radius={0.02}
            smoothness={3}
          >
            <SurfaceMaterial
              color={CAR_COLORS.brakeLightLens}
              glow={CAR_COLORS.brakeLightGlow}
              roughness={0.15}
              shine={2.4}
              surface="polished"
            />
          </RoundedBox>
        ))}
      </group>
    </TravelContext>
  );
}
