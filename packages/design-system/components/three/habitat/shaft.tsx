import { useFrame } from "@react-three/fiber";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { RAIL_SPAN } from "@repo/design-system/components/three/vehicle/cabin";
import { LIFT_COLORS } from "@repo/design-system/lib/material/lift";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/**
 * A lift shaft in metres: the height from one floor to the next, how far
 * behind the car's middle its back wall stands, how far out its side walls
 * stand, and how far toward the viewer they run.
 */
const SHAFT = { back: 0.98, floor: 3.2, front: 10, side: 1.45 } as const;

/** How many floors of the shaft are drawn below and above the car. */
const FLOORS = Arr.range(-3, 3);

/** How tall and wide a landing door's opening is, in metres. */
const DOOR = { tall: 2.1, wide: 0.95 } as const;

/** How far apart the brackets that hold each rail to the wall are, in metres. */
const BRACKET = SHAFT.floor / 2;

/** One concrete wall panel of one floor, `size` across, up and through, its middle at `position`. */
function Panel({
  position,
  size,
}: {
  readonly position: readonly [number, number, number];
  readonly size: readonly [number, number, number];
}) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={size} />
      <SurfaceMaterial
        color={LIFT_COLORS.concrete}
        repeat={[Math.max(size[0], size[2]) / 1.6, SHAFT.floor / 1.6]}
        roughness={0.95}
        surface="concrete"
      />
    </mesh>
  );
}

/**
 * A landing door in the back wall at one floor: its steel frame and closed
 * doors, the aluminium sill at floor level and the steel fascia below it.
 */
function Landing() {
  const face = -SHAFT.back + 0.03;
  return (
    <group>
      {Arr.map([-1, 1], (side) => (
        <mesh
          key={side}
          position={[(side * (DOOR.wide + 0.08)) / 2, DOOR.tall / 2, face]}
        >
          <boxGeometry args={[0.08, DOOR.tall, 0.05]} />
          <Matter finish="brushed" of="steel" />
        </mesh>
      ))}
      <mesh position={[0, DOOR.tall + 0.06, face]}>
        <boxGeometry args={[DOOR.wide + 0.16, 0.12, 0.05]} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      {Arr.map([-1, 1], (side) => (
        <mesh
          key={side}
          position={[
            (side * (DOOR.wide / 2 + 0.004)) / 2,
            DOOR.tall / 2,
            face - 0.01,
          ]}
        >
          <boxGeometry args={[DOOR.wide / 2 - 0.004, DOOR.tall, 0.03]} />
          <Matter finish="brushed" of="steel" />
        </mesh>
      ))}
      <mesh position={[0, -0.015, face + 0.05]}>
        <boxGeometry args={[DOOR.wide + 0.16, 0.03, 0.1]} />
        <Matter finish="brushed" of="aluminium" />
      </mesh>
      <mesh position={[0, -0.33, face + 0.002]}>
        <boxGeometry args={[DOOR.wide + 0.16, 0.6, 0.006]} />
        <Matter finish="brushed" of="steel" />
      </mesh>
    </group>
  );
}

/**
 * One guide rail of one floor: a steel T whose blade runs in the car's
 * guide shoes, held to the side wall by painted brackets.
 */
function Rail({ side }: { readonly side: -1 | 1 }) {
  const blade = RAIL_SPAN - 0.03;
  const flange = blade + 0.07;
  const reach = SHAFT.side - flange;
  return (
    <group>
      <mesh position={[side * (blade + 0.035), SHAFT.floor / 2, 0]}>
        <boxGeometry args={[0.07, SHAFT.floor, 0.016]} />
        <Matter finish="machined" of="steel" />
      </mesh>
      <mesh position={[side * (flange + 0.005), SHAFT.floor / 2, 0]}>
        <boxGeometry args={[0.01, SHAFT.floor, 0.12]} />
        <Matter finish="machined" of="steel" />
      </mesh>
      {Arr.map([BRACKET / 2, BRACKET * 1.5], (y) => (
        <mesh key={y} position={[side * (flange + 0.01 + reach / 2), y, 0]}>
          <boxGeometry args={[reach, 0.07, 0.16]} />
          <Matter color={LIFT_COLORS.frame} of="paint" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The shaft a lift car runs in, at real size, in metres, around a car whose
 * floor is at the origin: concrete walls behind and on both sides, a landing
 * door in the back wall at every floor, and a steel guide rail up each side.
 * It is drawn as the car sees it: `travel` is how far the car has risen,
 * and the shaft slides down past it by that much, one floor repeating, so
 * the car can run as far as it likes.
 *
 * @param travel - How far the car has risen since it started, in metres
 */
export function Shaft({ travel }: { readonly travel: () => number }) {
  const shaft = useRef<Group>(null);
  useFrame(() => {
    const risen = travel() % SHAFT.floor;
    shaft.current?.position.set(
      0,
      -(risen < 0 ? risen + SHAFT.floor : risen),
      0
    );
  });

  return (
    <group ref={shaft}>
      {Arr.map(FLOORS, (floor) => (
        <group key={floor} position={[0, floor * SHAFT.floor - 0.9, 0]}>
          <Panel
            position={[0, SHAFT.floor / 2, -SHAFT.back - 0.1]}
            size={[2 * SHAFT.side + 0.4, SHAFT.floor, 0.2]}
          />
          {Arr.map([-1, 1] as const, (side) => (
            <group key={side}>
              <Panel
                position={[
                  side * (SHAFT.side + 0.1),
                  SHAFT.floor / 2,
                  (SHAFT.front - SHAFT.back) / 2,
                ]}
                size={[0.2, SHAFT.floor, SHAFT.front + SHAFT.back]}
              />
              <Rail side={side} />
            </group>
          ))}
          <Landing />
        </group>
      ))}
    </group>
  );
}
