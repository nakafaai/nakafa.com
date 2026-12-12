import { VelocityArrow } from "@repo/design-system/components/contents/physics/kinematics/arrow";
import { sideLabel } from "@repo/design-system/components/contents/physics/vector/aircraft/drift";
import { VectorLabel } from "@repo/design-system/components/contents/physics/vector/label";
import type { Place } from "@repo/design-system/components/contents/physics/vector/orienteering/course";
import {
  copyTip,
  coursePlaces,
  labelGap,
  letterSpot,
  parkTrees,
} from "@repo/design-system/components/contents/physics/vector/orienteering/course";
import type {
  Marks,
  View,
} from "@repo/design-system/components/contents/physics/vector/orienteering/marks";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Grove } from "@repo/design-system/components/three/flora/grove";
import { Control } from "@repo/design-system/components/three/habitat/control";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** How high the arrows run over the grass: above the controls' kites, in metres. */
const HEIGHT = 2.2;

/** The radius of an arrow's shaft, and of the two position arrows under it, in metres. */
const THICK = 2;
const THIN = 1.5;

/** How far each ring round a control reaches, and the start's triangle, in metres. */
const RING = 5;
const TRIANGLE = 6.5;

/** The size of a label's letters, in metres. */
const LETTERS = 5;

/** How wide a vector's label runs, about ten letters of its math, in metres. */
const LABEL_WIDTH = LETTERS * 5.5;

/** How far a mark's letter stands from the mark, in metres. */
const LETTER_GAP = 10;

/** How far every crown keeps from the arrows and the marks, in metres. */
const CLEAR = 7;

/** How much room the camera keeps round the course for the arrows' labels, the same for every view so the map holds still, and how far the trees grow past it, in metres. */
const ROOM = 16;
const WOODS = 70;

/** The colour of each control's ring: A teal, B amber, C pink. */
const RINGS = [PLOT_COLORS.teal, PLOT_COLORS.amber, PLOT_COLORS.pink] as const;

/** How many corners the rings are drawn with. */
const ROUND = 48;

/**
 * An orienteering course in a park, seen by a drone over it: the start O
 * marked by a fuchsia triangle in the grass and the controls A, B and C by
 * their kites inside teal, amber and pink rings, among clumps of broadleaf
 * trees that leave every run open. The view picks the arrow drawn over the
 * grass: A to B, B to A, A to B drawn again from C beside the dashed
 * original, or A to B as the position of B less the position of A. East is
 * +x and north is -z, and the course's middle stands at the origin.
 */
export function CourseScene({
  marks,
  view,
}: {
  readonly marks: Marks;
  readonly view: View;
}) {
  const quantity = useQuantity();
  const places = coursePlaces(marks);
  const [start, a, b, c] = places;
  const tip = copyTip(marks);
  const length = (math: string, size: number) =>
    `\\lvert ${math}\\rvert=${quantity(size, "\\text{ m}", 1)}`;
  /** Each arrow the view draws: its ends, its colour and thickness, what its label reads, and the place its label keeps away from. */
  const shown = useMemo(() => {
    if (view === "back") {
      return [
        {
          color: PLOT_COLORS.violet,
          from: b,
          math: "\\overrightarrow{BA}",
          opposite: start,
          thick: THICK,
          to: a,
        },
      ];
    }
    if (view === "copy") {
      return [
        {
          color: PLOT_COLORS.violet,
          from: c,
          math: "\\overrightarrow{AB}",
          opposite: a,
          thick: THICK,
          to: tip,
        },
      ];
    }
    if (view === "difference") {
      return [
        {
          color: PLOT_COLORS.teal,
          from: start,
          math: "\\vec a",
          opposite: b,
          thick: THIN,
          to: a,
        },
        {
          color: PLOT_COLORS.amber,
          from: start,
          math: "\\vec b",
          opposite: a,
          thick: THIN,
          to: b,
        },
        {
          color: PLOT_COLORS.violet,
          from: a,
          math: "\\vec b-\\vec a",
          opposite: start,
          thick: THICK,
          to: b,
        },
      ];
    }
    return [
      {
        color: PLOT_COLORS.violet,
        from: a,
        math: "\\overrightarrow{AB}",
        opposite: start,
        thick: THICK,
        to: b,
      },
    ];
  }, [a, b, c, start, tip, view]);
  const labels = Arr.map(shown, (arrow) => {
    const size = Math.hypot(
      arrow.to.east - arrow.from.east,
      arrow.to.north - arrow.from.north
    );
    const math = length(arrow.math, size);
    return {
      color: arrow.color,
      math,
      place: sideLabel(
        arrow.from,
        arrow.to,
        arrow.opposite,
        labelGap(arrow.from, arrow.to, {
          height: LETTERS * 0.7,
          margin: arrow.thick + 2,
          width: LABEL_WIDTH,
        })
      ),
    };
  });
  const letters = [
    {
      color: PLOT_COLORS.fuchsia,
      name: "O",
      place: letterSpot(start, [a, b], LETTER_GAP),
    },
    {
      color: RINGS[0],
      name: "A",
      place: letterSpot(a, [start, b], LETTER_GAP),
    },
    {
      color: RINGS[1],
      name: "B",
      place: letterSpot(b, [start, a], LETTER_GAP),
    },
    { color: RINGS[2], name: "C", place: letterSpot(c, [tip], LETTER_GAP) },
  ] as const;
  const spots = [...places, tip, ...Arr.map(letters, (letter) => letter.place)];
  const least = {
    east: Math.min(...Arr.map(spots, (spot) => spot.east)) - ROOM,
    north: Math.min(...Arr.map(spots, (spot) => spot.north)) - ROOM,
  };
  const most = {
    east: Math.max(...Arr.map(spots, (spot) => spot.east)) + ROOM,
    north: Math.max(...Arr.map(spots, (spot) => spot.north)) + ROOM,
  };
  const middle = {
    east: (least.east + most.east) / 2,
    north: (least.north + most.north) / 2,
  };
  const at = (place: Place, height: number) =>
    [place.east - middle.east, height, middle.north - place.north] as const;
  const bounds = {
    x: { max: most.east - middle.east, min: least.east - middle.east },
    y: { max: HEIGHT + LETTERS, min: 0 },
    z: { max: middle.north - least.north, min: middle.north - most.north },
  };
  const trees = useMemo(
    () =>
      Arr.map(
        parkTrees(
          marks,
          {
            east: [least.east - WOODS, most.east + WOODS],
            north: [least.north - WOODS, most.north + WOODS],
          },
          CLEAR
        ),
        (tree) => ({
          at: [tree.east - middle.east, middle.north - tree.north] as const,
          spread: tree.spread,
        })
      ),
    [
      least.east,
      least.north,
      marks,
      middle.east,
      middle.north,
      most.east,
      most.north,
    ]
  );

  return (
    <group>
      <CameraBounds bounds={bounds}>
        {Arr.map([a, b, c], (control, index) => (
          <group key={RINGS[index]}>
            <group position={at(control, 0)}>
              <Control />
            </group>
            <GuideLine
              color={RINGS[index] ?? PLOT_COLORS.pink}
              lineWidth={3}
              points={Arr.map(Arr.range(0, ROUND), (step) => {
                const turn = (step / ROUND) * 2 * Math.PI;
                return at(
                  {
                    east: control.east + RING * Math.cos(turn),
                    north: control.north + RING * Math.sin(turn),
                  },
                  0.15
                );
              })}
            />
          </group>
        ))}
        <group position={at(start, 0)}>
          <Control />
        </group>
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={3}
          points={Arr.map([0, 1, 2, 3], (corner) => {
            const turn = Math.PI / 2 + (corner * 2 * Math.PI) / 3;
            return at(
              {
                east: start.east + TRIANGLE * Math.cos(turn),
                north: start.north + TRIANGLE * Math.sin(turn),
              },
              0.15
            );
          })}
        />
        {view === "copy" && (
          <GuideLine
            color={getColor("WHITE")}
            dashed
            dashSize={4}
            gapSize={3}
            lineWidth={3}
            opacity={0.85}
            points={[at(a, HEIGHT), at(b, HEIGHT)]}
          />
        )}
        {Arr.map(shown, (arrow) => (
          <VelocityArrow
            color={arrow.color}
            from={at(arrow.from, arrow.thick === THICK ? HEIGHT : HEIGHT - 0.4)}
            key={arrow.math}
            thick={arrow.thick}
            to={at(arrow.to, arrow.thick === THICK ? HEIGHT : HEIGHT - 0.4)}
          />
        ))}
        {Arr.map(labels, (label) => (
          <VectorLabel
            color={label.color}
            key={label.math}
            position={at(label.place, HEIGHT)}
            size={LETTERS}
          >
            <InlineMath math={label.math} />
          </VectorLabel>
        ))}
        {Arr.map(letters, (letter) => (
          <VectorLabel
            color={letter.color}
            key={letter.name}
            position={at(letter.place, HEIGHT)}
            size={LETTERS * 1.2}
          >
            <InlineMath math={letter.name} />
          </VectorLabel>
        ))}
      </CameraBounds>
      <CameraBounds exclude>
        <Grove trees={trees} />
      </CameraBounds>
    </group>
  );
}
