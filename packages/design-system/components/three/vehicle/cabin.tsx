import { RoundedBox } from "@react-three/drei";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { LIFT_COLORS } from "@repo/design-system/lib/material/lift";
import { Array as Arr } from "effect";

/**
 * The inside of a passenger lift car, in metres: how wide it is across x,
 * how deep along z and how tall from its floor to its ceiling.
 */
export const CABIN = { deep: 1.3, tall: 2.2, wide: 1.5 } as const;

/** How thick the car's walls, floor and ceiling are, in metres. */
const SKIN = { floor: 0.06, roof: 0.06, wall: 0.03 } as const;

/** How far out from the middle of the car its guide shoes run on the shaft's rails, in metres. */
export const RAIL_SPAN = 0.98;

/** The car's frame: how far out its uprights stand, and the heights of its crosshead and its plank. */
const FRAME = { crosshead: 2.62, plank: -0.32, upright: 0.86 } as const;

/** The sides of the car, as signs along x. */
const SIDES = [-1, 1] as const;

/** The hoist ropes from the crosshead up the shaft: where each runs across x, and how far up they are drawn. */
const ROPES = { across: [-0.045, -0.015, 0.015, 0.045], reach: 30 } as const;

/** One side wall of brushed steel, with its handrail on standoffs. */
function Wall({ side }: { readonly side: -1 | 1 }) {
  const inner = side * (CABIN.wide / 2);
  return (
    <group>
      <RoundedBox
        args={[SKIN.wall, CABIN.tall, CABIN.deep]}
        position={[inner + (side * SKIN.wall) / 2, CABIN.tall / 2, 0]}
        radius={0.006}
        smoothness={2}
      >
        <Matter finish="brushed" of="steel" />
      </RoundedBox>
      <mesh
        position={[inner - side * 0.055, 0.92, -0.05]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.016, 0.016, CABIN.deep - 0.35, 20]} />
        <Matter finish="polished" of="steel" />
      </mesh>
      {Arr.map([-0.42, 0.32], (z) => (
        <mesh
          key={z}
          position={[inner - side * 0.028, 0.92, z]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.008, 0.008, 0.055, 12]} />
          <Matter finish="polished" of="steel" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The back of the car: a steel kick panel, a pane of glass from waist to
 * head height so the shaft shows through, and a steel band above it.
 */
function Back() {
  const z = -CABIN.deep / 2 - SKIN.wall / 2;
  const kick = 0.32;
  const band = 0.16;
  const pane = CABIN.tall - kick - band;
  return (
    <group>
      <mesh position={[0, kick / 2, z]}>
        <boxGeometry args={[CABIN.wide, kick, SKIN.wall]} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      <mesh position={[0, kick + pane / 2, z]}>
        <boxGeometry args={[CABIN.wide, pane, 0.012]} />
        <Matter of="glass" />
      </mesh>
      <mesh position={[0, CABIN.tall - band / 2, z]}>
        <boxGeometry args={[CABIN.wide, band, SKIN.wall]} />
        <Matter finish="brushed" of="steel" />
      </mesh>
    </group>
  );
}

/**
 * The car's painted steel frame outside its walls: an upright on each side
 * with its guide shoes on the rails, the crosshead over the roof that the
 * hoist ropes hang it from, and the plank under the floor.
 */
function Frame() {
  const span = 2 * FRAME.upright + 0.1;
  const tall = FRAME.crosshead - FRAME.plank;
  return (
    <group>
      {Arr.map(SIDES, (side) => (
        <group key={side}>
          <mesh position={[side * FRAME.upright, FRAME.plank + tall / 2, 0]}>
            <boxGeometry args={[0.08, tall, 0.12]} />
            <Matter color={LIFT_COLORS.frame} of="paint" />
          </mesh>
          {Arr.map([FRAME.plank + 0.05, FRAME.crosshead - 0.05], (y) => (
            <mesh key={y} position={[side * (RAIL_SPAN - 0.045), y, 0]}>
              <boxGeometry args={[0.09, 0.16, 0.13]} />
              <Matter color={LIFT_COLORS.frame} of="paint" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, FRAME.crosshead, 0]}>
        <boxGeometry args={[span, 0.16, 0.12]} />
        <Matter color={LIFT_COLORS.frame} of="paint" />
      </mesh>
      <mesh position={[0, FRAME.plank, 0]}>
        <boxGeometry args={[span, 0.14, 0.12]} />
        <Matter color={LIFT_COLORS.frame} of="paint" />
      </mesh>
      {Arr.map(ROPES.across, (x) => (
        <mesh key={x} position={[x, FRAME.crosshead + ROPES.reach / 2, 0]}>
          <cylinderGeometry args={[0.0065, 0.0065, ROPES.reach, 8]} />
          <Matter finish="wound" of="steel" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * A passenger lift car at real size, in metres, cut away at the front so
 * whoever rides in it shows: a studded rubber floor with an aluminium sill,
 * brushed steel side walls with handrails, a glass back through which the
 * shaft shows, a ceiling with its light panel, and outside the walls the
 * painted frame, its guide shoes and the hoist ropes it hangs from. The
 * origin is on the middle of the floor, the open front faces +z, and the car
 * runs up and down along y.
 */
export function Cabin() {
  return (
    <group>
      <RoundedBox
        args={[CABIN.wide + 2 * SKIN.wall, SKIN.floor, CABIN.deep]}
        position={[0, -SKIN.floor / 2, 0]}
        radius={0.006}
        smoothness={2}
      >
        <SurfaceMaterial
          color={LIFT_COLORS.floor}
          repeat={[7, 6]}
          roughness={0.85}
          surface="rubber"
        />
      </RoundedBox>
      <mesh position={[0, 0.004, CABIN.deep / 2 - 0.035]}>
        <boxGeometry args={[CABIN.wide, 0.008, 0.07]} />
        <Matter finish="brushed" of="aluminium" />
      </mesh>
      <mesh position={[0, -SKIN.floor - 0.3, CABIN.deep / 2 - 0.004]}>
        <boxGeometry args={[CABIN.wide, 0.6, 0.008]} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      {Arr.map(SIDES, (side) => (
        <Wall key={side} side={side} />
      ))}
      <Back />
      <mesh position={[0, CABIN.tall + SKIN.roof / 2, 0]}>
        <boxGeometry
          args={[CABIN.wide + 2 * SKIN.wall, SKIN.roof, CABIN.deep]}
        />
        <Matter color={LIFT_COLORS.ceiling} of="enamel" />
      </mesh>
      <mesh
        position={[0, CABIN.tall - 0.003, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[CABIN.wide - 0.5, CABIN.deep - 0.5]} />
        <Matter color={LIFT_COLORS.light} glow={1} of="light" />
      </mesh>
      <Frame />
    </group>
  );
}
