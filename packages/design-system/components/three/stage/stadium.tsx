import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { ovalPath } from "@repo/design-system/components/three/stage/oval";
import {
  useBand,
  useWay,
} from "@repo/design-system/components/three/stage/pavement";
import { useSurfaceMaps } from "@repo/design-system/components/three/surface/material";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useMemo } from "react";
import type { BufferGeometry } from "three";

/**
 * A standard 400 m athletics track, in metres (World Athletics Track and
 * Field Facilities Manual, 2019): straights of 84.39 m between bends whose
 * kerb has a radius of 36.50 m, and eight lanes of 1.22 m, each line 5 cm
 * wide counted in the lane outside it.
 */
export const ATHLETICS = {
  kerb: 36.5,
  lane: 1.22,
  lanes: 8,
  line: 0.05,
  straight: 84.39,
} as const;

/** How far the synthetic surface runs past the outer line, and how wide the kerb is. */
const RUNOFF = 1;
const KERB = 0.05;

/** How many legs each bend is drawn with: enough that no bend shows. */
const BEND_STEPS = 72;

/** The red of a synthetic track, and the white of its lines. */
const SURFACE = TOWN_COLORS.athleticsTrack;
const PAINT = ROAD_COLORS.roadPaint;

/** How long one tile of the track's grain lies, in metres. */
const GRAIN = 0.8;

/** How high each layer lies over the one under it, and the draw order of the lowest. */
const LAYER = 0.004;
const ORDER = -9;

/**
 * One band of the track laid on the ground at its layer, drawn nearer the
 * camera than the layers under it, as a camera high over a stadium cannot
 * tell so small a height apart.
 */
function Layer({
  children,
  geometry,
  layer,
}: {
  readonly children: ReactNode;
  readonly geometry: BufferGeometry;
  readonly layer: number;
}) {
  const { floor = 0 } = useStage();

  return (
    <mesh
      geometry={geometry}
      position={[0, floor + layer * LAYER, 0]}
      receiveShadow
      renderOrder={ORDER + layer}
    >
      {children}
    </mesh>
  );
}

/** The poured polyurethane of the lanes: red, matt, with its rubber grain. */
function Synthetic({ length }: { readonly length: number }) {
  const maps = useSurfaceMaps("rubber", length / GRAIN, 12 / GRAIN);

  return (
    <meshPhysicalMaterial
      aoMap={maps.finish}
      color={SURFACE}
      normalMap={maps.normal}
      normalScale={[0.8, 0.8]}
      polygonOffset
      polygonOffsetFactor={-2}
      polygonOffsetUnits={-8}
      roughness={0.92}
      roughnessMap={maps.finish}
    />
  );
}

/** The white paint of a line, laid over the red. */
function Paint() {
  return (
    <meshStandardMaterial
      color={PAINT}
      depthWrite={false}
      polygonOffset
      polygonOffsetFactor={-3}
      polygonOffsetUnits={-12}
      roughness={0.7}
      transparent
    />
  );
}

/** One painted line round the track, `radius` from the bend centres. */
function Line({
  middle,
  radius,
  way,
}: {
  readonly middle: number;
  readonly radius: number;
  readonly way: readonly (readonly [number, number])[];
}) {
  const geometry = useBand(
    way,
    true,
    middle - radius - ATHLETICS.line,
    middle - radius
  );

  return (
    <Layer geometry={geometry} layer={3}>
      <Paint />
    </Layer>
  );
}

/** The finish line across every lane at the end of the home straight, on +z. */
function Finish() {
  const outer = ATHLETICS.kerb + ATHLETICS.lane * ATHLETICS.lanes;
  const across = useMemo(
    () =>
      [
        [ATHLETICS.straight / 2, ATHLETICS.kerb],
        [ATHLETICS.straight / 2, outer],
      ] as const,
    [outer]
  );
  const way = useWay(across, false);
  const geometry = useBand(way, false, -ATHLETICS.line, ATHLETICS.line);

  return (
    <Layer geometry={geometry} layer={3}>
      <Paint />
    </Layer>
  );
}

/**
 * A 400 m athletics track on the lab's ground, around its middle: the red
 * synthetic surface of eight lanes, flush with the grass of the infield and
 * the ground outside it, the white kerb line and the lines between the
 * lanes, and the finish line across the end of the home straight on +z. It
 * is laid on the ground's relief and never stands up from it.
 */
export function AthleticsTrack() {
  const outer = ATHLETICS.kerb + ATHLETICS.lane * ATHLETICS.lanes;
  const middle = (ATHLETICS.kerb + outer) / 2;
  const path = useMemo(
    () => ovalPath(ATHLETICS.straight, middle, BEND_STEPS),
    [middle]
  );
  const way = useWay(path, true);
  const surface = useBand(
    way,
    true,
    middle - outer - RUNOFF,
    middle - ATHLETICS.kerb + KERB
  );
  const kerb = useBand(
    way,
    true,
    middle - ATHLETICS.kerb,
    middle - ATHLETICS.kerb + KERB
  );
  const length = 2 * ATHLETICS.straight + 2 * Math.PI * middle;
  const lines = useMemo(
    () =>
      Arr.makeBy(
        ATHLETICS.lanes,
        (index) => ATHLETICS.kerb + ATHLETICS.lane * (index + 1)
      ),
    []
  );

  return (
    <CameraBounds exclude>
      <Layer geometry={surface} layer={2}>
        <Synthetic length={length} />
      </Layer>
      <Layer geometry={kerb} layer={3}>
        <Paint />
      </Layer>
      {Arr.map(lines, (radius) => (
        <Line key={radius} middle={middle} radius={radius} way={way} />
      ))}
      <Finish />
    </CameraBounds>
  );
}
