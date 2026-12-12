import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  roofMesh,
  wallMesh,
} from "@repo/design-system/components/three/stage/house";
import { townHouses } from "@repo/design-system/components/three/stage/lots";
import {
  Band,
  useBand,
  useWay,
} from "@repo/design-system/components/three/stage/pavement";
import { GroundMaterial } from "@repo/design-system/components/three/stage/terrain";
import { getColor } from "@repo/design-system/lib/color";
import { STREET_COLORS } from "@repo/design-system/lib/material/street";
import { Array as Arr } from "effect";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";

/** How wide the asphalt of a street is, and the pavement on each side of it, in metres. */
export const ASPHALT = 7;
export const PAVEMENT = 2.5;

/** The plaster of the walls and the clay tile and sheet metal of the roofs, which each house picks among. */
const WALLS = [
  STREET_COLORS.plasterCream,
  STREET_COLORS.plasterSand,
  STREET_COLORS.plasterWhite,
  STREET_COLORS.plasterOchre,
  STREET_COLORS.plasterLinen,
] as const;
const ROOFS = [
  STREET_COLORS.tileTerracotta,
  STREET_COLORS.tileRust,
  STREET_COLORS.tileClay,
  STREET_COLORS.tileBrown,
  STREET_COLORS.sheetZinc,
] as const;

/** No ground kept clear: every lot of the town gets its house. */
const NOTHING_CLEAR = [] as const;

/** How far the streets run past the town, so none ends in view. */
const RUN_ON = 4;

/** Builds one shared geometry from the numbers of a house's mesh. */
export function geometryOf(mesh: ReturnType<typeof wallMesh>) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(mesh.positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(mesh.normals, 3));
  geometry.setIndex(mesh.indices);
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * One street straight through a town along x or along z, with its
 * pavements, laid on the ground and running `far` metres each way.
 *
 * @param along - The axis the street runs along
 * @param at - Where it crosses the other axis, in metres
 * @param far - How far it runs each way from the middle, in metres
 */
export function Street({
  along,
  at,
  far,
}: {
  readonly along: "x" | "z";
  readonly at: number;
  readonly far: number;
}) {
  const path = useMemo(
    () =>
      along === "x"
        ? ([
            [-far, at],
            [far, at],
          ] as const)
        : ([
            [at, -far],
            [at, far],
          ] as const),
    [along, at, far]
  );
  const way = useWay(path, false);
  const asphalt = useBand(way, false, -ASPHALT / 2, ASPHALT / 2);
  const kerbs = useBand(
    way,
    false,
    -ASPHALT / 2 - PAVEMENT,
    ASPHALT / 2 + PAVEMENT
  );

  return (
    <>
      <Band geometry={kerbs} layer={1}>
        <GroundMaterial kind="concrete" layer={1} repeat={[far, 4]} />
      </Band>
      <Band geometry={asphalt} layer={along === "x" ? 2 : 3}>
        <GroundMaterial
          kind="asphalt"
          layer={along === "x" ? 2 : 3}
          repeat={[far, 6]}
        />
      </Band>
    </>
  );
}

/**
 * A town on the lab's ground seen from above: straight streets every
 * `block` metres on x and on z, each with its asphalt and its pavements,
 * running on past the town into the haze, and on every block rows of
 * plastered houses under clay tile and sheet roofs, facing their streets,
 * with gardens behind them. One geometry serves every wall and one every
 * roof, each drawn in a single call, so a town of a thousand houses costs
 * two. Streets run through the origin.
 *
 * @param area - The range the houses cover on x and on z, in metres
 * @param block - From one street to the next, in metres
 * @param clear - Stretches of ground kept free of houses, for buildings the scene places itself
 */
export function Town({
  area,
  block,
  clear = NOTHING_CLEAR,
}: {
  readonly area: {
    readonly x: readonly [number, number];
    readonly z: readonly [number, number];
  };
  readonly block: number;
  readonly clear?: readonly {
    readonly x: readonly [number, number];
    readonly z: readonly [number, number];
  }[];
}) {
  const houses = useMemo(
    () => townHouses(area, block, ASPHALT + 2 * PAVEMENT, clear),
    [area, block, clear]
  );
  const shapes = useMemo(
    () => ({ roof: geometryOf(roofMesh()), walls: geometryOf(wallMesh()) }),
    []
  );
  const walls = useRef<InstancedMesh>(null);
  const roofs = useRef<InstancedMesh>(null);
  const far =
    Math.max(
      Math.abs(area.x[0]),
      Math.abs(area.x[1]),
      Math.abs(area.z[0]),
      Math.abs(area.z[1])
    ) * RUN_ON;
  const streets = useMemo(
    () => ({
      x: Arr.map(
        Arr.range(Math.floor(area.z[0] / block), Math.ceil(area.z[1] / block)),
        (line) => line * block
      ),
      z: Arr.map(
        Arr.range(Math.floor(area.x[0] / block), Math.ceil(area.x[1] / block)),
        (line) => line * block
      ),
    }),
    [area, block]
  );

  useEffect(
    () => () => {
      shapes.roof.dispose();
      shapes.walls.dispose();
    },
    [shapes]
  );

  useLayoutEffect(() => {
    const spot = new Matrix4();
    const turn = new Quaternion();
    const up = new Vector3(0, 1, 0);
    const place = new Vector3();
    const size = new Vector3();
    const tint = new Color();
    Arr.forEach(houses, (house, index) => {
      turn.setFromAxisAngle(up, house.turn);
      place.set(house.x, 0, house.z);
      size.set(house.long, house.tall, house.deep);
      spot.compose(place, turn, size);
      walls.current?.setMatrixAt(index, spot);
      roofs.current?.setMatrixAt(index, spot);
      walls.current?.setColorAt(
        index,
        tint.set(WALLS[Math.floor(house.wall * WALLS.length)] ?? WALLS[0])
      );
      roofs.current?.setColorAt(
        index,
        tint.set(ROOFS[Math.floor(house.roof * ROOFS.length)] ?? ROOFS[0])
      );
    });
    for (const mesh of [walls.current, roofs.current]) {
      if (mesh !== null) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor !== null) {
          mesh.instanceColor.needsUpdate = true;
        }
        mesh.computeBoundingSphere();
      }
    }
  }, [houses]);

  return (
    <CameraBounds exclude>
      {Arr.map(streets.x, (at) => (
        <Street along="x" at={at} far={far} key={`x${at}`} />
      ))}
      {Arr.map(streets.z, (at) => (
        <Street along="z" at={at} far={far} key={`z${at}`} />
      ))}
      <instancedMesh
        args={[shapes.walls, undefined, houses.length]}
        castShadow
        receiveShadow
        ref={walls}
      >
        <Matter color={getColor("WHITE")} of="paint" />
      </instancedMesh>
      <instancedMesh
        args={[shapes.roof, undefined, houses.length]}
        castShadow
        receiveShadow
        ref={roofs}
      >
        <Matter color={getColor("WHITE")} of="ceramic" />
      </instancedMesh>
    </CameraBounds>
  );
}
