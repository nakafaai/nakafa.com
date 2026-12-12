import { useFrame, useThree } from "@react-three/fiber";
import type { Landmark } from "@repo/design-system/components/contents/physics/kinematics/origin/street";
import {
  LANDMARKS,
  LandmarkSchema,
  measuredFrom,
  RIDE_DURATION,
  rideGraph,
  ridePosition,
  rideSummary,
  rideTravelled,
  rideTurn,
} from "@repo/design-system/components/contents/physics/kinematics/origin/street";
import { MotionPlot } from "@repo/design-system/components/contents/physics/kinematics/plot";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Dot } from "@repo/design-system/components/three/optic/mark";
import { OverlayVector } from "@repo/design-system/components/three/overlay/vector";
import {
  isNarrowThreeScene,
  threeSceneFrameVariants,
} from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  Flagpole,
  Home,
  Shop,
} from "@repo/design-system/components/three/stage/landmark";
import {
  ASPHALT,
  PAVEMENT,
  Town,
} from "@repo/design-system/components/three/stage/town";
import { Cyclist } from "@repo/design-system/components/three/vehicle/cyclist";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useRef, useState } from "react";
import type { Group } from "three";

/** The stretch of street the scene shows, in metres east of the store. */
const STREET = { east: 62, west: -6 } as const;

/** How fast the ride plays: its 12 s in 8 wall seconds. */
const PLAY_RATE = 1.5;

/** How far from the middle of the street each lane's rider keeps, in metres: riding east on the north lane, back west on the south, keeping left. */
const LANE = ASPHALT / 4;

/** Where the landmarks' fronts stand, back from the north pavement, in metres. */
const FRONTS = -(ASPHALT / 2 + PAVEMENT + 0.6);

/** The row along the south pavement where the scale and the position arrow lie, in metres. */
const ROW = ASPHALT / 2 + PAVEMENT / 2;

/** How high over the pavement the arrow and the scale's marks float, in metres. */
const MARKS = 0.4;

/** Every 10 m along the street, where the scale reads a position. */
const SCALE = Arr.makeBy(7, (index) => index * 10);

/** What the camera frames: the stretch of street, its landmarks and the scale. */
const FRAME = {
  x: { max: STREET.east, min: STREET.west },
  y: { max: 8.4, min: 0 },
  z: { max: ROW + 1, min: FRONTS - 7 },
} as const;

/** The frame shape, width over height, below which the camera looks along the street instead of across it. */
const NARROW = 1.2;

/** How far the town's street grid is shifted east, so its cross streets fall 25 m west of the shop and 25 m east of the flagpole. */
const TOWN_SHIFT = 75;

/**
 * The town around the street, on the town's own grid, and the lots kept
 * clear: for the shop, Rani's house and the flagpole on the north side, and
 * all along the south side in view, so no house stands between the camera
 * and the street.
 */
const TOWN = {
  area: { x: [-175, 85], z: [-100, 100] },
  clear: [
    { x: [-87, -63], z: [-25, -4] },
    { x: [-67, -43], z: [-25, -4] },
    { x: [-37, -13], z: [-25, -4] },
    { x: [-95, -5], z: [4, 40] },
  ],
} as const;

interface StreetOriginPositionLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    change: ReactNode;
    chooseOrigin: string;
    end: ReactNode;
    origins: Record<Landmark, ReactNode>;
    start: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A cyclist rides along a street with a store at zero, Rani's house at
 * 20 m, and a flagpole at 50 m, east positive. The learner takes any
 * landmark as the origin: every position the card reads and the whole
 * position-time graph shift by that landmark's coordinate, while the
 * cyclist and the change of position stay exactly the same.
 */
export function StreetOriginPositionLab({
  description,
  labels,
  title,
}: StreetOriginPositionLabProps) {
  const [origin, setOrigin] = useState<Landmark>("store");
  const measure = useQuantity();
  const summary = rideSummary(origin);
  const isLandmark = Schema.is(LandmarkSchema);
  const signed = (value: number) =>
    `${value > 0 ? "+" : ""}${measure(value, "\\text{ m}", 0)}`;

  return (
    <VisualCard
      onReset={() => {
        setOrigin("store");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseOrigin}
          gridColumns="3"
          onValueChange={(value) => {
            if (isLandmark(value)) {
              setOrigin(value);
            }
          }}
          type="single"
          value={origin}
          variant="outline"
        >
          {Arr.map(LandmarkSchema.literals, (landmark) => (
            <ToggleGroupItem key={landmark} value={landmark}>
              {labels.origins[landmark]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="grass"
          reach={STREET.east - STREET.west}
          setting="field"
        >
          <Suspense fallback={null}>
            <StreetCamera />
            <StreetScene origin={origin} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <MotionPlot
          curve={{
            color: PLOT_COLORS.orange,
            label: <InlineMath math="x(t)" />,
            points: rideGraph(origin),
          }}
          end={{
            color: PLOT_COLORS.pink,
            label: labels.end,
            point: { x: RIDE_DURATION, y: summary.end },
          }}
          secant={labels.change}
          start={{
            color: PLOT_COLORS.teal,
            label: labels.start,
            point: { x: 0, y: summary.start },
          }}
          x={{ caption: "t\\ (\\text{s})", domain: [0, RIDE_DURATION] }}
          y={{ caption: "x\\ (\\text{m})", domain: [-30, 50] }}
        />
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.start}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath math={signed(summary.start)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.end}
            value={
              <span style={{ color: PLOT_COLORS.pink }}>
                <InlineMath math={signed(summary.end)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.change}
            value={
              <span style={{ color: PLOT_COLORS.amber }}>
                <InlineMath math={`\\Delta x=${signed(summary.change)}`} />
              </span>
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The street from a little above its south side: the shop at zero, Rani's
 * house and the flagpole on the north pavement, the cyclist riding out
 * along the north lane, turning round and riding back along the south
 * lane, the scale along the south pavement reading every 10 m from the
 * chosen origin, the origin ringed in teal, and the position as an orange
 * arrow from the origin to the cyclist, in the town around them.
 */
function StreetScene({ origin }: { readonly origin: Landmark }) {
  const { advance, playing } = useTimeline(0, RIDE_DURATION / PLAY_RATE);
  const rider = useRef<Group>(null);
  const travelled = useRef(rideTravelled(RIDE_DURATION));
  const zero = LANDMARKS[origin];
  const foot = useRef<[number, number, number]>([zero, MARKS, ROW]);
  const here = useRef<[number, number, number]>([
    ridePosition(RIDE_DURATION),
    MARKS,
    ROW,
  ]);

  useFrame((_, delta) => {
    const time = advance(delta) * PLAY_RATE;
    const turn = rideTurn(time);
    const position = ridePosition(time);
    travelled.current = rideTravelled(time);
    here.current[0] = position;
    foot.current[0] = zero;
    rider.current?.position.set(position, 0, -LANE + 2 * LANE * turn);
    rider.current?.rotation.set(0, -Math.PI * turn, 0);
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <CameraBounds exclude>
        <group position={[TOWN_SHIFT, 0, 0]}>
          <Town area={TOWN.area} block={100} clear={TOWN.clear} />
        </group>
        <group position={[LANDMARKS.store, 0, FRONTS]}>
          <Shop />
        </group>
        <group position={[LANDMARKS.house, 0, FRONTS]}>
          <Home />
        </group>
      </CameraBounds>
      <CameraBounds bounds={FRAME}>
        <group position={[LANDMARKS.pole, 0, FRONTS + 1.2]}>
          <Flagpole color={PLOT_COLORS.violet} />
        </group>
        <group ref={rider}>
          <Cyclist rolled={() => travelled.current} />
        </group>
        {Arr.map(SCALE, (at) => (
          <group key={at} position={[at, MARKS, ROW]}>
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <Dot color={getColor("SLATE", 800)} size={0.32} />
              <Dot color={getColor("SLATE", 50)} size={0.22} />
            </group>
            <ThreeLabel
              anchorY="top"
              color={getColor("SLATE", 800)}
              fontSize="annotation"
              minimumFontSize={14}
              outlineColor={getColor("SLATE", 50)}
              outlineWidth={0.05}
              position={[0, 0, 1.1]}
            >
              <InlineMath math={String(measuredFrom(origin, at))} />
            </ThreeLabel>
          </group>
        ))}
        <group position={[zero, MARKS, ROW]} rotation={[-Math.PI / 2, 0, 0]}>
          <Dot color={PLOT_COLORS.teal} size={1} />
          <Dot color={getColor("SLATE", 50)} size={0.6} />
        </group>
        <OverlayVector
          color={PLOT_COLORS.orange}
          from={() => foot.current}
          thick={0.28}
          to={() => here.current}
        />
      </CameraBounds>
    </>
  );
}

/**
 * The camera over the street: from across it, a little above, on a wide
 * card, and from further west along it on a narrow one, so the 70 m of
 * street fills either frame.
 */
function StreetCamera() {
  const size = useThree((state) => state.size);
  const narrow = isNarrowThreeScene(size, NARROW);
  return (
    <CameraControls
      cameraPosition={narrow ? [-24, 13, 26] : [-12, 11, 34]}
      cameraTarget={[26, 1.5, -2]}
      fov={30}
      framing="content"
      maxPolarAngle={Math.PI / 2 - 0.12}
    />
  );
}
