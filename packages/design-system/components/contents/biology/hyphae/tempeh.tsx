import { useFrame } from "@react-three/fiber";
import type { Segment } from "@repo/design-system/components/contents/biology/hyphae/growth";
import {
  coverOf,
  growOf,
  lengthOf,
  SegmentSchema,
  sporesOf,
  TEMPEH,
} from "@repo/design-system/components/contents/biology/hyphae/growth";
import {
  BEAN,
  beansOf,
  reliefAt,
  shownBy,
  stalksOf,
  threadPlacements,
} from "@repo/design-system/components/contents/biology/hyphae/tray";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { LeafMat } from "@repo/design-system/components/three/flora/mat";
import { Seeds } from "@repo/design-system/components/three/flora/seeds";
import {
  Hyphae,
  MyceliumVeil,
  Sporangia,
} from "@repo/design-system/components/three/organism/fungus";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Slider } from "@repo/design-system/components/ui/slider";
import {
  useVisualScene,
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { BIOLOGY_COLORS } from "@repo/design-system/lib/material/biology";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Array as Arr, Option, Schema } from "effect";
import type { ReactNode } from "react";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** Played, the 36 hours pass in 18 seconds. */
const HOURS_PER_SECOND = 2;

/** Growth is worked out a quarter of an hour at a time. */
const STEP_HOURS = 0.25;

/** How many hours after a sporangium forms it has darkened with ripe spores. */
const RIPENING = 6;

/** Spores sown on the tray. */
const SPORES = 14;

/** The squares the tray is split into to measure how much the mould covers. */
const COVER_CELLS = 24;

/** How far the lab reaches from the tray's middle, in metres. */
const REACH = 0.04;

/** The height of the table the leaf lies on, just under the leaf's lowest fold, in metres. */
const TABLE = -0.0003;

/** One millimetre of the tray in the stage's metres. */
const MILLIMETRE = 0.001;

/** The room the beans and their mould take up, in millimetres: what the camera frames. */
const PATCH = {
  x: { max: TEMPEH.size / 2 + 1, min: -TEMPEH.size / 2 - 1 },
  y: { max: 3.6, min: 0 },
  z: { max: TEMPEH.size / 2 + 1, min: -TEMPEH.size / 2 - 1 },
} as const;

/** How far from the tray's middle the leaf starts to wave, and where it waves fully, in millimetres. */
const FLAT = { from: 19, to: 55 } as const;

/** How far the leaf's middle lies under the beans, so its vein ridges just touch them, in millimetres. */
const LEAF_DROP = 0.07;

/** How thick a spore stalk and how wide the sporangium on its tip is drawn. */
const STALK = { head: 0.2, radius: 0.028 } as const;

/** One quarter-hour of growth: the hyphae laid so far and the tips growing. */
const StageSchema = Schema.Struct({
  hours: Schema.Finite,
  segments: Schema.Array(SegmentSchema),
  tips: Schema.Finite,
});
type Stage = typeof StageSchema.Type;

/**
 * Advances the fermentation clock while the card plays, reporting each
 * quarter-hour step back to the lab card with no per-frame allocation.
 */
function TempehClock({
  hours,
  onHours,
}: {
  readonly hours: number;
  readonly onHours: (hours: number) => void;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const clock = useRef(hours);
  const sent = useRef(hours);

  useEffect(() => {
    if (hours !== sent.current) {
      clock.current = hours;
      sent.current = hours;
    }
  }, [hours]);

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    clock.current += Math.min(delta, 0.1) * HOURS_PER_SECOND;
    if (clock.current > TEMPEH.hours + 2) {
      clock.current = 0;
    }
    const rounded =
      Math.round(Math.min(TEMPEH.hours, clock.current) / STEP_HOURS) *
      STEP_HOURS;
    if (rounded !== sent.current) {
      sent.current = rounded;
      onHours(rounded);
    }
  });

  return <SimulationTicker running={playing} />;
}

/**
 * Tempeh in the making on its banana leaf: cooked soybean halves sown with
 * Rhizopus spores at 30 °C. Each spore grows a hypha whose tip moves on and
 * branches, the threads spread between the beans and digest them, and by
 * about a day and a half a white mycelium binds the beans into one cake. The
 * reader scrubs the hours; the footer reads the hyphae's total length, the
 * tips and the share of the tray covered.
 */
export function HyphaeDecayLab({
  description,
  labels,
  title,
}: {
  readonly description: NonNullable<ReactNode>;
  readonly labels: {
    readonly cover: ReactNode;
    readonly hours: string;
    readonly length: ReactNode;
    readonly tips: ReactNode;
    readonly time: ReactNode;
    readonly viewLabel: string;
  };
  readonly title: NonNullable<ReactNode>;
}) {
  const [hours, setHours] = useState<number>(TEMPEH.hours);
  const quantity = useQuantity();
  const stages = useMemo(() => growthOf(), []);
  const laid = useMemo(() => laidOf(stages), [stages]);
  const beans = useMemo(() => beansOf(), []);
  const stage =
    stages[Math.min(stages.length - 1, Math.round(hours / STEP_HOURS))];
  const segments = stage?.segments ?? [];
  const allSegments = useMemo(
    () =>
      Option.match(Arr.last(stages), {
        onNone: () => Arr.empty<Segment>(),
        onSome: (last) => last.segments,
      }),
    [stages]
  );
  const placements = useMemo(
    () => threadPlacements(allSegments, beans),
    [allSegments, beans]
  );
  const stalks = useMemo(
    () => stalksOf(allSegments, beans, (index) => Number(laid[index])),
    [allSegments, beans, laid]
  );
  const appearances = useMemo(
    () => Arr.map(stalks, (stalk) => stalk.appears),
    [stalks]
  );
  const relief = useCallback(
    (x: number, z: number) => reliefAt(beans, x, z),
    [beans]
  );
  const cover = coverOf(segments, COVER_CELLS);

  return (
    <VisualCard
      onReset={() => {
        setHours(TEMPEH.hours);
      }}
      onStop={() => {
        setHours(0);
      }}
    >
      <VisualCardHeader description={description} title={title} />

      <VisualCardToolbar>
        <div className="flex min-w-48 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span>{labels.hours}</span>
            <span className="tabular-nums">
              {Math.round(hours)}/{TEMPEH.hours}
            </span>
          </div>
          <Slider
            aria-label={labels.hours}
            max={TEMPEH.hours}
            min={0}
            onValueChange={setHours}
            step={STEP_HOURS}
            value={hours}
          />
        </div>
      </VisualCardToolbar>

      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage floor={TABLE} ground="oak" reach={REACH} setting="lab">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0.004, 0.044, 0.03]}
              cameraTarget={[0, 0.001, 0]}
              fov={36}
              framing="content"
              projection={{ kind: "perspective", near: 0.002 }}
            />
            <group scale={MILLIMETRE}>
              <TempehClock hours={hours} onHours={setHours} />
              <CameraBounds exclude>
                <LeafMat
                  color={BIOLOGY_COLORS.bananaLeaf}
                  depth={110}
                  drop={LEAF_DROP}
                  flatFrom={FLAT.from}
                  flatTo={FLAT.to}
                  repeat={[2, 2]}
                  width={150}
                />
              </CameraBounds>
              <CameraBounds bounds={PATCH}>
                <Seeds
                  baseColor={ECOLOGY_COLORS.soybean}
                  edgeColor={ECOLOGY_COLORS.soybeanEdge}
                  seeds={beans}
                  size={BEAN}
                />
                <Hyphae
                  color={BIOLOGY_COLORS.hypha}
                  placements={placements}
                  shown={segments.length}
                />
                <Sporangia
                  darkened={shownBy(appearances, hours - RIPENING)}
                  formed={shownBy(appearances, hours)}
                  headRadius={STALK.head}
                  ripeColor={BIOLOGY_COLORS.sporangium}
                  stalks={stalks}
                  stemColor={BIOLOGY_COLORS.hypha}
                  stemRadius={STALK.radius}
                  youngColor={BIOLOGY_COLORS.hypha}
                />
                <MyceliumVeil
                  color={BIOLOGY_COLORS.hypha}
                  cover={cover}
                  relief={relief}
                  span={TEMPEH.size + 2}
                />
              </CameraBounds>
            </group>
          </Suspense>
        </ScienceStage>
      </VisualCardBody>

      <VisualCardSceneActions />

      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.time}
            value={<InlineMath math={quantity(hours, "\\text{ h}", 0)} />}
          />
          <VisualFactTabular
            label={labels.length}
            value={
              <InlineMath
                math={quantity(lengthOf(segments) / 10, "\\text{ cm}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.tips}
            value={<InlineMath math={quantity(stage?.tips ?? 0, "", 0)} />}
          />
          <VisualFactTabular
            label={labels.cover}
            value={<InlineMath math={quantity(cover * 100, "\\%", 0)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/** The whole 36 hours of growth, a quarter-hour at a time, worked out once. */
function growthOf(): readonly Stage[] {
  const steps = Math.round(TEMPEH.hours / STEP_HOURS);
  return Arr.scan(
    Arr.range(1, steps),
    {
      hours: 0,
      live: sporesOf(SPORES),
      segments: Arr.empty<Segment>(),
      tips: SPORES,
    },
    (stage, step) => {
      const grown = growOf(stage.live, STEP_HOURS, step);
      return {
        hours: step * STEP_HOURS,
        live: grown.tips,
        segments: Arr.appendAll(stage.segments, grown.segments),
        tips: grown.tips.length,
      };
    }
  );
}

/**
 * The hour each stretch of hypha was laid, in the order they were laid: each
 * quarter-hour adds its stretches after those of the quarter-hours before.
 */
function laidOf(stages: readonly Stage[]) {
  return Arr.flatMap(stages, (stage, index) =>
    Arr.replicate(
      stage.hours,
      stage.segments.length - (stages[index - 1]?.segments.length ?? 0)
    )
  );
}
