import {
  courseGrid,
  courseSteps,
  roofSpan,
  TILE,
  TILE_TOP,
} from "@repo/design-system/components/three/energy/roof";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Shape,
  ShapeGeometry,
} from "three";

/** How far the tiles run past each gable wall, in metres. */
const VERGE = 0.25;

/** How many vertices draw each pantile's wave, by the stage's tier. */
const WAVE_SIDES = { full: 10, light: 8, low: 6, plain: 6 } as const;

/** A window: its width, height and the height of its sill above the ground. */
const WINDOW = { high: 1.15, sill: 0.9, wide: 1 } as const;

/** The doorway's width and height. */
const DOOR = { high: 2.05, wide: 0.95 } as const;

/** The white paint of the window frames, the fascia and the barge boards. */
function Trim() {
  return <Matter color={getColor("WHITE")} of="paint" />;
}

/** One course of pantiles as a geometry, shared by every course of the roof and freed with it. */
function useCourse(width: number) {
  const { tier } = useStage();
  const geometry = useMemo(() => {
    const grid = courseGrid(width, WAVE_SIDES[tier]);
    const built = new BufferGeometry();
    built.setAttribute(
      "position",
      new Float32BufferAttribute(grid.positions, 3)
    );
    built.setAttribute("uv", new Float32BufferAttribute(grid.uvs, 2));
    built.setIndex(grid.indices);
    built.computeVertexNormals();
    return built;
  }, [tier, width]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** The triangle of wall a gable closes under the roof, shared by both ends and freed with the house. */
function useGable(depth: number, rise: number) {
  const geometry = useMemo(() => {
    const outline = new Shape();
    outline.moveTo(-depth / 2, 0);
    outline.lineTo(depth / 2, 0);
    outline.lineTo(0, rise);
    outline.closePath();
    return new ShapeGeometry(outline);
  }, [depth, rise]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/**
 * One slope of the roof, in the slope's own frame: the ridge on its origin,
 * +z running down to the eave and +y out of the roof. It carries the deck,
 * the courses of pantiles, the fascia and the gutter along the eave.
 */
function Slope({
  children,
  length,
  width,
}: {
  readonly children?: ReactNode;
  readonly length: number;
  readonly width: number;
}) {
  const course = useCourse(width + 2 * VERGE);
  const tilt = -Math.atan(TILE.thick / (TILE.exposure + TILE.lap));
  const courses = useMemo<readonly Placement[]>(
    () =>
      Arr.map(courseSteps(length), (step) => ({
        position: [0, TILE.thick * 1.15, length - step],
        rotation: [tilt, 0, 0],
      })),
    [length, tilt]
  );

  return (
    <group>
      <mesh castShadow position={[0, -0.03, length / 2]} receiveShadow>
        <boxGeometry args={[width + 2 * VERGE, 0.04, length]} />
        <Matter of="oak" />
      </mesh>
      <Repeat placements={courses}>
        <primitive attach="geometry" object={course} />
        <SurfaceMaterial
          color={TOWN_COLORS.roofTerracotta}
          repeat={[1, 1]}
          roughness={0.82}
          surface="ceramic"
        />
      </Repeat>
      <mesh castShadow position={[0, -0.09, length + 0.015]}>
        <boxGeometry args={[width + 2 * VERGE, 0.17, 0.03]} />
        <Trim />
      </mesh>
      <mesh castShadow>
        <Sweep
          ends="flat"
          path={[
            [-width / 2 - VERGE, -0.13, length + 0.09],
            [width / 2 + VERGE, -0.13, length + 0.09],
          ]}
          radius={0.055}
        />
        <Matter color={getColor("WHITE")} of="plastic" />
      </mesh>
      <group position={[0, TILE_TOP, 0]}>{children}</group>
    </group>
  );
}

/**
 * A single-storey house as it stands in a village: rendered walls on a
 * concrete plinth, a pitched roof of terracotta pantiles with a ridge of
 * half-round tiles, white fascias and gutters, windows along its front and
 * a timber door. Its windows light from inside as `glow` rises, as a lamp in
 * each room does at dusk. Whatever the house carries on its roof, a row of
 * solar panels on their hooks and rails, is passed as `roof` and stands on
 * the tiles of the front slope, in that slope's frame: the ridge on its
 * origin, +z running down toward the eave, +y out of the roof.
 *
 * The house stands on y = 0 with its front facing +z, `width` metres along
 * x and `depth` metres deep, its walls `walls` metres high.
 *
 * @param pitch - The roof's pitch, in radians
 * @param overhang - How far the eaves reach past the walls, in metres
 * @param glow - How brightly the windows are lit from inside, from 0 to 1
 * @param roof - What stands on the tiles of the front slope
 */
export function Home({
  depth,
  glow = 0,
  overhang = 0.4,
  pitch = Math.PI / 6,
  roof,
  walls = 2.7,
  width,
}: {
  readonly depth: number;
  readonly glow?: number;
  readonly overhang?: number;
  readonly pitch?: number;
  readonly roof?: ReactNode;
  readonly walls?: number;
  readonly width: number;
}) {
  const { length, plate, ridge, rise } = roofSpan({
    depth,
    overhang,
    pitch,
    walls,
  });
  const gable = useGable(depth, rise);
  const glass = useMemo(() => {
    const first = -width / 2 + 1.15;
    const last = width / 2 - 2.55;
    const count = Math.max(1, Math.floor((last - first) / 1.9) + 1);
    return Arr.map(Arr.range(0, count - 1), (pane) => ({
      x:
        count === 1
          ? (first + last) / 2
          : first + (pane * (last - first)) / (count - 1),
    }));
  }, [width]);

  return (
    <group>
      <mesh castShadow position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.4, depth + 0.08]} />
        <SurfaceMaterial color={MACHINE_COLORS.concrete} surface="concrete" />
      </mesh>
      <mesh castShadow position={[0, (plate + 0.3) / 2, 0]} receiveShadow>
        <boxGeometry args={[width, plate - 0.3, depth]} />
        <SurfaceMaterial
          color={ENERGY_COLORS.wallPlaster}
          repeat={[Math.round(width), Math.round(walls)]}
          surface="concrete"
        />
      </mesh>
      {Arr.map([-1, 1] as const, (side) => (
        <mesh
          castShadow
          geometry={gable}
          key={side}
          position={[(side * width) / 2, plate, 0]}
          receiveShadow
          rotation={[0, (side * Math.PI) / 2, 0]}
        >
          <SurfaceMaterial
            color={ENERGY_COLORS.wallPlaster}
            repeat={[Math.round(depth), Math.round(rise + 1)]}
            surface="concrete"
          />
        </mesh>
      ))}
      <group position={[0, ridge, 0]} rotation={[pitch, 0, 0]}>
        <Slope length={length} width={width}>
          {roof}
        </Slope>
      </group>
      <group position={[0, ridge, 0]} rotation={[0, Math.PI, 0]}>
        <group rotation={[pitch, 0, 0]}>
          <Slope length={length} width={width} />
        </group>
      </group>
      <mesh
        castShadow
        position={[0, ridge + TILE.rise + 0.02, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry
          args={[0.11, 0.11, width + 2 * VERGE, 24, 1, false]}
        />
        <SurfaceMaterial
          color={TOWN_COLORS.roofTerracotta}
          repeat={[Math.round(width * 3), 1]}
          surface="ceramic"
        />
      </mesh>
      {Arr.map(glass, (pane) => (
        <group key={pane.x} position={[pane.x, WINDOW.sill, depth / 2]}>
          <mesh castShadow position={[0, WINDOW.high / 2, 0.02]}>
            <boxGeometry args={[WINDOW.wide + 0.1, WINDOW.high + 0.1, 0.06]} />
            <Trim />
          </mesh>
          <mesh position={[0, WINDOW.high / 2, 0.052]}>
            <boxGeometry
              args={[WINDOW.wide - 0.04, WINDOW.high - 0.04, 0.01]}
            />
            <meshPhysicalMaterial
              clearcoat={1}
              color={getColor("SLATE", 800)}
              emissive={ENERGY_COLORS.windowGlow}
              emissiveIntensity={glow * 2.4}
              roughness={0.08}
            />
          </mesh>
          <mesh castShadow position={[0, WINDOW.high / 2, 0.06]}>
            <boxGeometry args={[0.05, WINDOW.high - 0.04, 0.02]} />
            <Trim />
          </mesh>
          <mesh castShadow position={[0, -0.03, 0.07]}>
            <boxGeometry args={[WINDOW.wide + 0.2, 0.06, 0.16]} />
            <SurfaceMaterial
              color={MACHINE_COLORS.concrete}
              surface="concrete"
            />
          </mesh>
        </group>
      ))}
      <group position={[width / 2 - 0.9, 0.3, depth / 2]}>
        <mesh castShadow position={[0, DOOR.high / 2, 0.02]}>
          <boxGeometry args={[DOOR.wide + 0.1, DOOR.high + 0.06, 0.05]} />
          <Trim />
        </mesh>
        <mesh castShadow position={[0, DOOR.high / 2 - 0.01, 0.04]}>
          <boxGeometry args={[DOOR.wide - 0.04, DOOR.high - 0.04, 0.04]} />
          <Matter of="walnut" />
        </mesh>
        <mesh
          castShadow
          position={[DOOR.wide / 2 - 0.12, DOOR.high / 2, 0.075]}
        >
          <sphereGeometry args={[0.025, 16, 12]} />
          <Matter of="brass" />
        </mesh>
      </group>
    </group>
  );
}
