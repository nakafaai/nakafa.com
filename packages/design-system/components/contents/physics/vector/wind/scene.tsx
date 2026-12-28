import { useThree } from "@react-three/fiber";
import { VelocityArrow } from "@repo/design-system/components/contents/physics/kinematics/arrow";
import { clearOf } from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import { VectorLabel } from "@repo/design-system/components/contents/physics/vector/label";
import { splitLabels } from "@repo/design-system/components/contents/physics/vector/split";
import type { BreezeSchema } from "@repo/design-system/components/contents/physics/vector/wind/breeze";
import { breezeParts } from "@repo/design-system/components/contents/physics/vector/wind/breeze";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Gust } from "@repo/design-system/components/three/energy/gust";
import { Isle } from "@repo/design-system/components/three/habitat/isle";
import { Sea } from "@repo/design-system/components/three/stage/sea";
import {
  BUOY_MASTHEAD,
  Buoy,
} from "@repo/design-system/components/three/vessel/buoy";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { Suspense } from "react";

/** How far apart the weather buoys are moored, east and north, in metres. */
const SPACING = 24;

/** Where the buoys ride, as columns east and rows north of the middle one. */
const STATIONS = Arr.flatMap([-1, 0, 1], (row) =>
  Arr.map([-1, 0, 1], (column) => [column * SPACING, row * SPACING] as const)
);

/** How long each buoy's wind arrow is drawn for each metre per second of wind, in metres. */
const ARROW_SCALE = 0.8;

/**
 * How much larger the middle buoy's wind and its two components are drawn
 * than the arrows round it, so the split of the wind reads at a glance: on a
 * wide card, and on a phone's narrow one, where it spans about half the
 * card. All the arrows stay parallel and all grow with the speed.
 */
const HERO = 2;
const HERO_NARROW = 3.4;

/** The widest card, in CSS pixels, that draws the middle buoy's split at its phone size. */
const NARROW = 520;

/** How far a field buoy and its arrow must stand from the middle buoy's split to keep its own arrow, in metres. */
const CLEAR = 4;

/** How much larger than life the buoys are drawn, so each reads as a buoy from the air. */
const BUOY_SCALE = 1.8;

/** The strongest wind the card reaches, in metres per second. */
export const MAX_SPEED = 20;

/** How high the arrows fly: just over the anemometer that measures the wind, and the middle buoy's over them all. */
const HEIGHT = BUOY_MASTHEAD * BUOY_SCALE + 0.4;
const HERO_HEIGHT = HEIGHT + 2.5;

/** How much lower the components lie than the wind they split, so the wind stays on top where they overlap. */
const UNDER = 1;

/** The radius of a buoy's wind arrow, of the middle buoy's and of its components, in metres. */
const THICK = 0.55;
const HERO_THICK = 0.85;
const THIN = 0.6;

/** How much thicker the middle buoy's arrows are drawn on a phone's narrow card. */
const BOLD_NARROW = 1.3;

/** The size of a label's letters, in metres, on a wide card and on a phone: at least 14 CSS px. */
const LABEL = 3.8;
const LABEL_NARROW = 6;

/** How far a label stands from the arrow it names, in metres, on a wide card and on a phone. */
const GAP = 4.2;
const GAP_NARROW = 6.4;

/** How long the broadest ripples on the sea are, in metres: wind-ruffled water seen from the air. */
const RIPPLE = 0.8;

/** The low islets in the corners of the map, their crowns under the arrows that fly over them: where each stands, its beach's reach and its crown's height, in metres. */
const ISLES = [
  { at: [-37, -36], height: 2.2, radius: 11 },
  { at: [38, 35], height: 2, radius: 9 },
  { at: [39, -34], height: 1.6, radius: 6 },
  { at: [-39, 33], height: 1.5, radius: 6 },
] as const;

/** What the camera frames: every mooring with a margin round the outer ones, so an outer arrow that points out of the map runs off its edge as the wind runs on past it. */
const REACH = SPACING + 9;

/**
 * A steady wind over a calm sea among islets, seen from the air: nine
 * weather buoys moored in a grid, each measuring the same wind at its
 * masthead, so the same amber arrow stands over every one of them. The
 * middle buoy also shows the wind split into its east part (teal) and its
 * north part (pink), tip to tail. East is +x and north is -z.
 */
export function WindScene({
  breeze,
}: {
  readonly breeze: typeof BreezeSchema.Type;
}) {
  const narrow = useThree((state) => state.size.width) < NARROW;
  const parts = breezeParts(breeze);
  const east = parts.east * ARROW_SCALE;
  const north = parts.north * ARROW_SCALE;
  const tip = [east, HEIGHT, -north] as const;
  const hero = ARROW_SCALE * (narrow ? HERO_NARROW : HERO);
  const letters = narrow ? LABEL_NARROW : LABEL;
  const bold = narrow ? BOLD_NARROW : 1;
  const labels = splitLabels(
    parts.east,
    parts.north,
    (narrow ? GAP_NARROW : GAP) / hero,
    (2 * THIN) / hero
  );
  // A field buoy under the middle buoy's split leaves its arrow to the split,
  // which shows the same wind, larger.
  const corner = { east: parts.east * hero, north: 0 };
  const end = { east: parts.east * hero, north: parts.north * hero };
  const split: Parameters<typeof clearOf>[2] = [
    [ORIGIN, end],
    [ORIGIN, corner],
    [corner, end],
  ];
  const keeps = (x: number, z: number) =>
    clearOf({ east: x, north: z }, CLEAR, split) &&
    clearOf({ east: x + east, north: z + north }, CLEAR, split);
  // The camera frames every mooring with a margin, and the split's tip too.
  const bounds = {
    x: {
      max: Math.max(REACH, end.east + CLEAR),
      min: Math.min(-REACH, end.east - CLEAR),
    },
    y: { max: HEIGHT, min: 0 },
    z: {
      max: Math.max(REACH, -end.north + CLEAR),
      min: Math.min(-REACH, -end.north - CLEAR),
    },
  };
  const atHero = ({
    east: across,
    north: along,
  }: {
    readonly east: number;
    readonly north: number;
  }) => [across * hero, HERO_HEIGHT, -along * hero] as const;
  const under = HERO_HEIGHT - UNDER;

  return (
    <group>
      <CameraBounds bounds={bounds}>
        {Arr.map(STATIONS, ([x, z], index) => (
          <group key={`${x}:${z}`} position={[x, 0, -z]}>
            <group scale={BUOY_SCALE}>
              <Buoy phase={index * 1.7} wind={breeze.speed} />
            </group>
            {(x !== 0 || z !== 0) && keeps(x, z) && (
              <VelocityArrow
                color={PLOT_COLORS.amber}
                from={MASTHEAD}
                thick={THICK}
                to={tip}
              />
            )}
          </group>
        ))}
        <VelocityArrow
          color={PLOT_COLORS.amber}
          from={[0, HERO_HEIGHT, 0]}
          thick={HERO_THICK * bold}
          to={[parts.east * hero, HERO_HEIGHT, -parts.north * hero]}
        />
        <VelocityArrow
          color={PLOT_COLORS.teal}
          from={[0, under, 0]}
          thick={THIN * bold}
          to={[parts.east * hero, under, 0]}
        />
        <VelocityArrow
          color={PLOT_COLORS.pink}
          from={[parts.east * hero, under, 0]}
          thick={THIN * bold}
          to={[parts.east * hero, under, -parts.north * hero]}
        />
        {breeze.speed > 0 && (
          <VectorLabel
            color={PLOT_COLORS.amber}
            position={atHero(labels.whole)}
            size={letters}
          >
            <InlineMath math="\vec v" />
          </VectorLabel>
        )}
        {labels.east.shown && (
          <VectorLabel
            color={PLOT_COLORS.teal}
            position={atHero(labels.east)}
            size={letters}
          >
            <InlineMath math="v_x" />
          </VectorLabel>
        )}
        {labels.north.shown && (
          <VectorLabel
            color={PLOT_COLORS.pink}
            position={atHero(labels.north)}
            size={letters}
          >
            <InlineMath math="v_y" />
          </VectorLabel>
        )}
      </CameraBounds>
      <CameraBounds exclude>
        <Gust
          east={parts.east}
          half={SPACING * 2.2}
          height={1.6}
          north={parts.north}
        />
        <Suspense fallback={null}>
          <Sea
            color={MARINE_COLORS.sea}
            level={0}
            ripple={RIPPLE}
            swell={1.2}
          />
        </Suspense>
        {Arr.map(ISLES, (isle) => (
          <Isle
            at={isle.at}
            height={isle.height}
            key={`${isle.at[0]}:${isle.at[1]}`}
            radius={isle.radius}
          />
        ))}
      </CameraBounds>
    </group>
  );
}

/** The middle buoy, where the split of the wind starts. */
const ORIGIN = { east: 0, north: 0 } as const;

/** Where each buoy's arrow starts: its masthead. */
const MASTHEAD = [0, HEIGHT, 0] as const;
