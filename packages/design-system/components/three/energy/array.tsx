import { panelSize } from "@repo/design-system/components/three/energy/cells";
import { SolarPanel } from "@repo/design-system/components/three/energy/panel";
import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** The gap left between neighbouring panels for their clamps, in metres. */
const CLAMP_GAP = 0.02;

/** How high the rails stand above the tiles on their hooks, and the rail's own height, in metres. */
const STANDOFF = 0.05;
const RAIL = 0.04;

/** How far each rail stands from the middle of its row of panels, along the slope. */
const RAIL_AT = 0.42;

/** How high above the tiles the back of each panel rests on the rails. */
export const ARRAY_DECK = STANDOFF + RAIL;

/**
 * Where each panel of an array `columns` wide and `rows` deep stands on the
 * roof, centred on the array's middle: across the slope along x and down it
 * along z, each panel in portrait with its length down the slope.
 */
function panelPlaces(columns: number, rows: number) {
  const { length, width } = panelSize();
  return Arr.flatMap(Arr.range(0, rows - 1), (row) =>
    Arr.map(Arr.range(0, columns - 1), (column) => ({
      x: (column - (columns - 1) / 2) * (width + CLAMP_GAP),
      z: (row - (rows - 1) / 2) * (length + CLAMP_GAP),
    }))
  );
}

/**
 * Solar panels on a pitched roof, as an installer fixes them: stainless
 * hooks under the tiles, two aluminium rails across the slope under every
 * row, and the panels clamped to the rails in portrait, their glass a hand's
 * breadth above the tiles. It stands in the frame of the slope it is on
 * (+z down the slope, +y out of the roof), centred on its origin.
 *
 * @param columns - The panels across the slope in each row
 * @param rows - The rows of panels down the slope
 */
export function RoofArray({
  columns,
  rows,
}: {
  readonly columns: number;
  readonly rows: number;
}) {
  const { length, width } = panelSize();
  const span = columns * (width + CLAMP_GAP);
  const places = useMemo(() => panelPlaces(columns, rows), [columns, rows]);
  const rails = useMemo(
    () =>
      Arr.flatMap(Arr.range(0, rows - 1), (row) =>
        Arr.map([-1, 1] as const, (side) => ({
          z: (row - (rows - 1) / 2) * (length + CLAMP_GAP) + side * RAIL_AT,
        }))
      ),
    [length, rows]
  );
  const hooks = useMemo<readonly Placement[]>(() => {
    const along = Math.max(2, Math.round(span / 1.1) + 1);
    return Arr.flatMap(rails, (rail) =>
      Arr.map(Arr.range(0, along - 1), (hook) => ({
        position: [
          (hook / (along - 1) - 0.5) * (span - 0.3),
          STANDOFF / 2,
          rail.z,
        ],
      }))
    );
  }, [rails, span]);

  return (
    <group>
      <Repeat placements={hooks}>
        <boxGeometry args={[0.035, STANDOFF, 0.05]} />
        <Matter of="steel" />
      </Repeat>
      {Arr.map(rails, (rail) => (
        <mesh
          castShadow
          key={rail.z}
          position={[0, STANDOFF + RAIL / 2, rail.z]}
          receiveShadow
        >
          <boxGeometry args={[span + 0.1, RAIL, 0.04]} />
          <Matter color={MATTER_COLORS.aluminium} of="anodised" />
        </mesh>
      ))}
      {Arr.map(places, (place) => (
        <group
          key={`${place.x}:${place.z}`}
          position={[place.x, ARRAY_DECK, place.z]}
        >
          <SolarPanel />
        </group>
      ))}
    </group>
  );
}
