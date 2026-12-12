import { useFrame, useThree } from "@react-three/fiber";
import type {
  Observer,
  WalkWay,
} from "@repo/design-system/components/contents/physics/kinematics/train/carriage";
import {
  carriagePlace,
  ObserverSchema,
  PITCH,
  passengerPlace,
  passengerVelocity,
  stationSlide,
  trainVelocity,
  WalkWaySchema,
} from "@repo/design-system/components/contents/physics/kinematics/train/carriage";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { OverlayVector } from "@repo/design-system/components/three/overlay/vector";
import {
  isNarrowThreeScene,
  threeSceneFrameVariants,
} from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Rail } from "@repo/design-system/components/three/stage/rail";
import {
  STATION,
  Station,
} from "@repo/design-system/components/three/stage/station";
import {
  CARRIAGE,
  Carriage,
} from "@repo/design-system/components/three/vehicle/carriage";
import { Passenger } from "@repo/design-system/components/three/vehicle/passenger";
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
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useRef, useState } from "react";
import type { Group } from "three";

/** A commuter train and a walking pace, in m/s (72 km/h and an easy walk). */
const TRAIN = 20;
const WALK = 1.5;

/** The scene plays at a quarter of real speed, so the walk can be seen beside the train. */
const PLAY_RATE = 0.25;

/** How long one pass of the scene lasts, in seconds of the ride: a 16 m walk along the carriage. */
const PASS = 16 / WALK;

/** The carriages either side of the passenger's, so the train fills the platform whichever way it is seen. */
const COUPLED = [-2, -1, 1, 2] as const;

/** How long a velocity is drawn, in metres per m/s, and how high over the roof each arrow flies. */
const ARROW_SCALE = 0.5;
const PASSENGER_ARROW = CARRIAGE.eaves + 0.9;
const TRAIN_ARROW = CARRIAGE.eaves + 1.8;

/** How far the station runs each way: past any frame, whichever way it slides. */
const STATION_RUN = 160;

/** What the camera frames: the passenger's carriage and the arrows over it, in metres. */
const FRAME = {
  x: { max: 10, min: -10 },
  y: { max: TRAIN_ARROW, min: 0 },
  z: { max: CARRIAGE.half, min: -CARRIAGE.half },
} as const;

/** The frame shape, width over height, below which the camera stands further along the platform. */
const NARROW = 1.2;

interface TrainPassengerRelativeLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    chooseObserver: string;
    chooseWay: string;
    observers: Record<Observer, ReactNode>;
    passenger: ReactNode;
    train: ReactNode;
    viewLabel: string;
    walk: ReactNode;
    ways: Record<WalkWay, ReactNode>;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A passenger walks along a commuter carriage moving at 20 m/s. Watched
 * from the platform, the passenger moves at 21.5 m/s walking forward and at
 * 18.5 m/s walking back; watched from a seat inside, at just 1.5 m/s either
 * way, while the platform slides backward at 20 m/s.
 */
export function TrainPassengerRelativeLab({
  description,
  labels,
  title,
}: TrainPassengerRelativeLabProps) {
  const [observer, setObserver] = useState<Observer>("platform");
  const [way, setWay] = useState<WalkWay>("forward");
  const quantity = useQuantity();
  const isObserver = Schema.is(ObserverSchema);
  const isWay = Schema.is(WalkWaySchema);
  const signed = (value: number) =>
    `${value > 0 ? "+" : ""}${quantity(value, "\\text{ m/s}", 1)}`;

  return (
    <VisualCard
      onReset={() => {
        setObserver("platform");
        setWay("forward");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseObserver}
          gridColumns="2"
          onValueChange={(value) => {
            if (isObserver(value)) {
              setObserver(value);
            }
          }}
          type="single"
          value={observer}
          variant="outline"
        >
          <ToggleGroupItem value="platform">
            {labels.observers.platform}
          </ToggleGroupItem>
          <ToggleGroupItem value="train">
            {labels.observers.train}
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          aria-label={labels.chooseWay}
          gridColumns="2"
          onValueChange={(value) => {
            if (isWay(value)) {
              setWay(value);
            }
          }}
          type="single"
          value={way}
          variant="outline"
        >
          <ToggleGroupItem value="forward">
            {labels.ways.forward}
          </ToggleGroupItem>
          <ToggleGroupItem value="backward">
            {labels.ways.backward}
          </ToggleGroupItem>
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
          ground="concrete"
          reach={40}
          setting="field"
        >
          <Suspense fallback={null}>
            <PlatformCamera />
            <TrainScene observer={observer} way={way} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.train}
            value={
              <span style={{ color: PLOT_COLORS.pink }}>
                <InlineMath math={signed(trainVelocity(TRAIN, observer))} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.walk}
            value={
              <InlineMath math={signed(way === "forward" ? WALK : -WALK)} />
            }
          />
          <VisualFactTabular
            label={labels.passenger}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath
                  math={signed(passengerVelocity(TRAIN, WALK, way, observer))}
                />
              </span>
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The camera on the platform side, a little above the heads of the people
 * waiting: square to the track on a wide card and further along the
 * platform on a narrow one, so the carriage runs across either frame.
 */
function PlatformCamera() {
  const size = useThree((state) => state.size);
  const narrow = isNarrowThreeScene(size, NARROW);
  return (
    <CameraControls
      cameraPosition={narrow ? [-9, 4.6, 15] : [0, 4.2, 17]}
      cameraTarget={[0, 2.3, 0]}
      fov={34}
      framing="content"
      maxPolarAngle={Math.PI / 2 - 0.1}
    />
  );
}

/**
 * The station and the train as one observer sees them. From the platform
 * the train runs past and the passenger, seen through the windows in a
 * shirt the teal of its arrow, moves with it plus the walk; from a seat
 * inside the carriage stands still, the platform slides back, and the
 * passenger just walks. The passenger's velocity flies over the roof in
 * teal and the train's in pink.
 */
function TrainScene({
  observer,
  way,
}: {
  readonly observer: Observer;
  readonly way: WalkWay;
}) {
  const { advance, playing } = useTimeline(0, PASS / PLAY_RATE);
  const station = useRef<Group>(null);
  const train = useRef<Group>(null);
  const walker = useRef<Group>(null);
  const walked = useRef(0);
  const own = useRef<[number, number, number]>([0, PASSENGER_ARROW, 0]);
  const ownTip = useRef<[number, number, number]>([0, PASSENGER_ARROW, 0]);
  const carriage = useRef<[number, number, number]>([0, TRAIN_ARROW, 0]);
  const carriageTip = useRef<[number, number, number]>([0, TRAIN_ARROW, 0]);
  const velocity = passengerVelocity(TRAIN, WALK, way, observer);
  const trainSpeed = trainVelocity(TRAIN, observer);

  useFrame((_, delta) => {
    const time = advance(delta) * PLAY_RATE;
    const middle = carriagePlace(observer, TRAIN, time);
    const inside = passengerPlace(way, WALK, time);
    walked.current = time * WALK;
    station.current?.position.set(
      stationSlide(observer, TRAIN, STATION.bay, time),
      0,
      0
    );
    train.current?.position.set(middle, 0, 0);
    walker.current?.position.set(inside, CARRIAGE.floor, 0);
    own.current[0] = middle + inside;
    ownTip.current[0] = middle + inside + velocity * ARROW_SCALE;
    carriage.current[0] = middle;
    carriageTip.current[0] = middle + trainSpeed * ARROW_SCALE;
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <CameraBounds exclude>
        <group ref={station}>
          <Station far={STATION_RUN} />
          <Rail gauge={CARRIAGE.gauge} sleeper={0.22} spacing={0.5} />
        </group>
      </CameraBounds>
      <CameraBounds bounds={FRAME}>
        <group ref={train}>
          <Carriage />
          {Arr.map(COUPLED, (place) => (
            <group key={place} position={[place * PITCH, 0, 0]}>
              <Carriage />
            </group>
          ))}
          <group
            ref={walker}
            rotation={[0, way === "forward" ? 0 : Math.PI, 0]}
          >
            <Passenger shirt={PLOT_COLORS.teal} walked={() => walked.current} />
          </group>
        </group>
        <OverlayVector
          color={PLOT_COLORS.teal}
          from={() => own.current}
          thick={0.1}
          to={() => ownTip.current}
        />
        <OverlayVector
          color={PLOT_COLORS.pink}
          from={() => carriage.current}
          thick={0.1}
          to={() => carriageTip.current}
        />
      </CameraBounds>
    </>
  );
}
