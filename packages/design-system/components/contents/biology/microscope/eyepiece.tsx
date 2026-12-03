import { useThree } from "@react-three/fiber";
import type { Specimen } from "@repo/design-system/components/contents/biology/microscope/optics";
import {
  GRATICULE_DIVISIONS,
  GRATICULE_SPAN,
  MICROMETER_DIVISION,
} from "@repo/design-system/components/contents/biology/microscope/optics";
import type { SlideCell } from "@repo/design-system/components/contents/biology/microscope/slide";
import {
  micrometerLines,
  slideCells,
} from "@repo/design-system/components/contents/biology/microscope/slide";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  BrightField,
  EngravedScale,
  SpecimenCanvas,
} from "@repo/design-system/components/three/optic/field";
import { BIOLOGY_COLORS } from "@repo/design-system/lib/material/biology";
import { REAGENT_COLORS } from "@repo/design-system/lib/material/reagent";
import { Array as Arr, Match } from "effect";
import { useMemo } from "react";

/** The field's radius in its own units, as `BrightField` draws it. */
const FIELD_RADIUS = 60;

/** The fewest device pixels a cell is drawn across so its wall and nucleus stay clear. */
const CELL_PIXELS = 8;

/** The stains each specimen takes, as the cell's body, its wall or membrane, and its nucleus. */
const STAIN = {
  cheek: {
    body: BIOLOGY_COLORS.cheekCell,
    edge: BIOLOGY_COLORS.methyleneBlue,
    nucleus: BIOLOGY_COLORS.methyleneDark,
  },
  onion: {
    body: BIOLOGY_COLORS.onionCell,
    edge: BIOLOGY_COLORS.onionWall,
    nucleus: BIOLOGY_COLORS.onionNucleus,
  },
  root: {
    body: BIOLOGY_COLORS.rootCell,
    edge: BIOLOGY_COLORS.rootWall,
    nucleus: BIOLOGY_COLORS.chromatinStain,
  },
} as const;

/**
 * The view down the eyepiece: the bright field with the specimen drawn at
 * its true size for the field's diameter, and, when the eyepiece carries one,
 * the graticule's scale fixed across the middle of the field whatever the
 * objective.
 *
 * @param diameter - The field's diameter on the slide, in millimetres
 * @param cell - How long one cell of the specimen is, in micrometres
 */
export function EyepieceView({
  cell,
  diameter,
  graticule,
  specimen,
}: {
  readonly cell: number;
  readonly diameter: number;
  readonly graticule: boolean;
  readonly specimen: Specimen;
}) {
  const unitsPerMicrometre = (2 * FIELD_RADIUS) / (diameter * 1000);
  return (
    <BrightField radius={FIELD_RADIUS}>
      {specimen === "micrometer" ? (
        <Micrometer spacing={MICROMETER_DIVISION * unitsPerMicrometre} />
      ) : (
        <Cells size={cell * unitsPerMicrometre} specimen={specimen} />
      )}
      {graticule ? <Graticule /> : null}
    </BrightField>
  );
}

/** How tall a graticule tick is at division `index`, as a share of the tallest: full every tenth, longer every fifth. */
function tickShare(index: number) {
  if (index % 10 === 0) {
    return 1;
  }
  return index % 5 === 0 ? 5 / 7 : 3 / 7;
}

/** A circle of `radius` around `middle`, as a closed polygon. */
function circle(
  middle: readonly [number, number],
  radius: number,
  corners = 14
) {
  return Arr.map(Arr.range(0, corners - 1), (corner) => {
    const angle = (corner / corners) * Math.PI * 2;
    return [
      middle[0] + Math.cos(angle) * radius,
      middle[1] + Math.sin(angle) * radius,
    ] as const;
  });
}

/**
 * The stained parts of one cell's nucleus as polygons. A root-tip cell in
 * mitosis shows its chromosomes: thickened in prophase, lined up across the
 * middle in metaphase, pulled into two bands in anaphase, and gathered into
 * two new nuclei in telophase.
 */
function nucleusShapes(cell: SlideCell) {
  const [x, z] = cell.nucleus;
  const r = cell.nucleusRadius;
  const rod = (cx: number, cz: number, angle: number, long = r * 0.7) => {
    const along = [Math.cos(angle) * long, Math.sin(angle) * long] as const;
    const across = [
      -Math.sin(angle) * r * 0.14,
      Math.cos(angle) * r * 0.14,
    ] as const;
    return [
      [cx - along[0] - across[0], cz - along[1] - across[1]],
      [cx + along[0] - across[0], cz + along[1] - across[1]],
      [cx + along[0] + across[0], cz + along[1] + across[1]],
      [cx - along[0] + across[0], cz - along[1] + across[1]],
    ] as const;
  };
  const lane = (offset: number, tilt: number) =>
    Arr.map(Arr.range(0, 5), (index) =>
      rod(x + offset, z + (index - 2.5) * r * 0.42, tilt)
    );
  return Match.value(cell.phase).pipe(
    Match.when("interphase", () => [circle(cell.nucleus, r)]),
    Match.when("prophase", () =>
      Arr.map(Arr.range(0, 6), (index) =>
        rod(
          x + Math.cos(index * 2.1) * r * 0.45,
          z + Math.sin(index * 2.1) * r * 0.45,
          index * 1.3,
          r * 0.4
        )
      )
    ),
    Match.when("metaphase", () => lane(0, 0)),
    Match.when("anaphase", () => [
      ...lane(-r * 1.1, 0.25),
      ...lane(r * 1.1, -0.25),
    ]),
    Match.when("telophase", () => [
      circle([x - r * 1.4, z], r * 0.7),
      circle([x + r * 1.4, z], r * 0.7),
      rod(x, z, Math.PI / 2, r * 1.6),
    ]),
    Match.exhaustive
  );
}

/** The specimen's cells, each `size` field units long, with their walls and nuclei. */
function Cells({
  size,
  specimen,
}: {
  readonly size: number;
  readonly specimen: "cheek" | "onion" | "root";
}) {
  // The field's orthographic camera zooms to its pixels per field unit.
  const pixels = useThree((state) => state.camera.zoom * state.viewport.dpr);
  const drawn = Math.max(size, CELL_PIXELS / pixels);
  const { cellOutlines, nucleiOutlines } = useMemo(() => {
    const cells = slideCells(specimen, drawn, FIELD_RADIUS);
    return {
      cellOutlines: Arr.map(cells, (cell) => cell.outline),
      nucleiOutlines: Arr.flatMap(cells, nucleusShapes),
    };
  }, [drawn, specimen]);
  const stain = STAIN[specimen];

  return (
    <SpecimenCanvas
      bodyColor={stain.body}
      cellOutlines={cellOutlines}
      edgeColor={stain.edge}
      lineWidth={drawn * 0.05}
      nucleiOutlines={nucleiOutlines}
      nucleusColor={stain.nucleus}
      radius={FIELD_RADIUS}
    />
  );
}

/** The engraved scale of a stage micrometer: a line every 10 um across the field. */
function Micrometer({ spacing }: { readonly spacing: number }) {
  const lines = micrometerLines(spacing, FIELD_RADIUS);
  const ticks = useMemo(
    () =>
      Arr.flatMap(lines, (line) => [
        line.x,
        0.1,
        6,
        line.x,
        0.1,
        6 + line.length * 14,
      ]),
    [lines]
  );

  return (
    <EngravedScale
      barLength={FIELD_RADIUS * 2}
      barPosition={[0, 0.05, 6]}
      barThickness={0.35}
      color={BIOLOGY_COLORS.ink}
      ticks={ticks}
    />
  );
}

/**
 * The graticule in the eyepiece: a scale of 100 divisions across the middle
 * of the field, numbered every ten.
 */
function Graticule() {
  const length = 2 * FIELD_RADIUS * GRATICULE_SPAN;
  const step = length / GRATICULE_DIVISIONS;
  const ticks = useMemo(
    () =>
      Arr.flatMap(Arr.range(0, GRATICULE_DIVISIONS), (index) => {
        const tall = 7 * tickShare(index);
        const x = -length / 2 + index * step;
        return [x, 0.4, 0, x, 0.4, -tall];
      }),
    [length, step]
  );

  return (
    <group>
      <EngravedScale
        barLength={length}
        barPosition={[0, 0.35, 0]}
        barThickness={0.4}
        color={BIOLOGY_COLORS.graticule}
        ticks={ticks}
      />
      {Arr.map(Arr.range(0, 10), (index) => (
        <ThreeLabel
          color={BIOLOGY_COLORS.graticule}
          fontSize="compact"
          key={index}
          outlineColor={REAGENT_COLORS.microscopeLight}
          outlineWidth={0.02}
          position={[-length / 2 + index * 10 * step, 0.5, -11]}
        >
          {index * 10}
        </ThreeLabel>
      ))}
    </group>
  );
}
