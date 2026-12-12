import { useFrame } from "@react-three/fiber";
import { echo } from "@repo/design-system/components/contents/physics/waves/wave";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { THREE_FONT_SIZE } from "@repo/design-system/components/three/data/constants";
import { Cliff } from "@repo/design-system/components/three/habitat/cliff";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { EchoFronts } from "@repo/design-system/components/three/optic/echo";
import { Sea } from "@repo/design-system/components/three/stage/sea";
import type { SkiffRig } from "@repo/design-system/components/three/vehicle/skiff";
import { Skiff } from "@repo/design-system/components/three/vehicle/skiff";
import { getColor } from "@repo/design-system/lib/color";
import { BOAT_COLORS } from "@repo/design-system/lib/material/boat";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import type { Group } from "three";

/** The cliff the boat heads for: how high it stands, how far its foot reaches under the sea, and how far its coast and top run, in metres. */
const COAST = {
  along: 2400,
  back: 600,
  bay: 0,
  foot: 10,
  height: 64,
  seed: 9,
} as const;

/**
 * How much larger than life the boat is drawn: a 4.6 m skiff would be a
 * speck beside a 700 m crossing, so it is drawn eight times its size, about
 * as long as the 40 m it moves, while it keeps its true speed and place.
 */
const BOAT_SCALE = 8;

/** How high over the water the paths are drawn, in metres, so the ripples never hide them. */
const SKIM = 0.6;

/** How high over the water the sound's fronts are drawn, in metres, clear of the swell. */
const FRONT_HEIGHT = 1.2;

/** How wide each front is drawn, in screen pixels either side of its middle. */
const FRONT_WIDTH = 1.6;

/** How far the boat reaches to each side of its middle, in metres, as drawn. */
const BOAT_REACH = 24;

/**
 * The fewest CSS pixels a length is drawn at, and the dark plate round each
 * so it reads over the sea: its colour, and its width as a share of the
 * height of the label's letters.
 */
const LENGTH_LABEL = {
  least: 16,
  plate: getColor("ZINC", 950),
  share: 0.22,
} as const;

/** How far toward the camera each path is laid beside the boat's line, as shares of the starting distance: the boat's, the sound's way out, its way back. */
const LANES = { back: 0.3, boat: 0.1, out: 0.2 } as const;

/**
 * A line one metre long along x, which a group stretches to a path. A path
 * that runs toward -x is turned half round rather than stretched by a
 * negative amount, which would turn its faces away from the camera.
 */
const UNIT_PATH = [
  [0, 0, 0],
  [1, 0, 0],
] as const;

/**
 * Which way the camera looks from the middle of the paths: from behind the
 * boat and off to one side, a little above the water, so the cliff's face,
 * the boat and the fronts on the sea stand together under the horizon. Its
 * distance is fitted to the frame.
 */
const VIEW = [0.75, 0.22, 0.75] as const;

/**
 * The length of one path, in its colour on a dark plate so it reads over the
 * sea, standing just above the path where `position` says.
 */
function Length({
  anchorX,
  children,
  color,
  position,
}: {
  readonly anchorX: "center" | "right";
  readonly children: ReactNode;
  readonly color: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX={anchorX}
      anchorY="bottom"
      color={color}
      fontSize="compact"
      minimumFontSize={LENGTH_LABEL.least}
      outlineColor={LENGTH_LABEL.plate}
      outlineWidth={THREE_FONT_SIZE.compact * LENGTH_LABEL.share}
      position={position}
    >
      {children}
    </ThreeLabel>
  );
}

/**
 * A boat heads for a sea cliff at its real speed and sounds its horn. The
 * sound's front spreads over the water as a circle at the speed of sound,
 * reaches the cliff, and comes back as the circle the cliff reflects, which
 * meets the boat short of where it sounded; nothing of it passes into the
 * cliff. The boat is drawn eight times its size. Three paths grow on the water
 * beside the boat's line: the sound's way out, its way back, and the boat's
 * way forward, each with its length. A paused card shows the moment the
 * echo reaches the boat.
 */
export function EchoScene({
  boat,
  sound,
  time,
}: {
  /** The boat's speed toward the cliff, in m s⁻¹. */
  readonly boat: number;
  /** The speed of sound in air, in m s⁻¹. */
  readonly sound: number;
  /** The time from the horn to the echo, in seconds. */
  readonly time: number;
}) {
  const trip = echo(boat, sound, time);
  const { advance } = useTimeline(0, time);
  const travelled = useRef(0);
  // Whether the echo has left the cliff yet: its path and its length show only from then.
  const [returned, setReturned] = useState(false);
  const skiff = useRef<SkiffRig>(null);
  const hull = useRef<Group>(null);
  const out = useRef<Group>(null);
  const back = useRef<Group>(null);
  const moved = useRef<Group>(null);
  const crag = useMemo(() => ({ ...COAST }), []);
  const quantity = (metres: number) => `${Math.round(metres)}\\text{ m}`;
  /** How far toward the camera a path lies beside the boat's line, in metres. */
  const lane = (share: number) => share * trip.start;
  const far = 2 * trip.start;

  useFrame((_, delta) => {
    const now = advance(delta);
    const reach = Math.max(sound * now, 1e-3);
    travelled.current = reach;
    hull.current?.position.set(-boat * now, 0, 0);
    skiff.current?.drive(0, 0, Math.PI, boat, now);
    out.current?.scale.set(Math.min(reach, trip.start), 1, 1);
    back.current?.scale.set(Math.max(reach - trip.start, 1e-3), 1, 1);
    if (back.current !== null) {
      back.current.visible = reach > trip.start;
    }
    if (reach > trip.start !== returned) {
      setReturned(reach > trip.start);
    }
    moved.current?.scale.set(Math.max(boat * now, 1e-3), 1, 1);
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[
          -trip.start / 2 + VIEW[0] * trip.start,
          VIEW[1] * trip.start,
          lane(LANES.out) + VIEW[2] * trip.start,
        ]}
        cameraTarget={[-trip.start / 2, 0, lane(LANES.out)]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.45}
      />
      <Sea level={0} swell={1.8} />
      <CameraBounds exclude>
        <group position={[-trip.start, 0, 0]}>
          <Cliff crag={crag} />
        </group>
        <EchoFronts
          back={PLOT_COLORS.pink}
          height={FRONT_HEIGHT}
          outward={PLOT_COLORS.amber}
          radius={() => travelled.current}
          source={[0, 0]}
          span={[-trip.start, far, -far, far]}
          wall={-trip.start}
          width={FRONT_WIDTH}
        />
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: BOAT_REACH, min: -trip.start - 20 },
          y: { max: COAST.height, min: 0 },
          z: { max: lane(LANES.back), min: -BOAT_REACH },
        }}
      >
        <group ref={hull} scale={BOAT_SCALE}>
          <Skiff color={BOAT_COLORS.hullPaint} level={0} ref={skiff} />
        </group>
        <group
          position={[0, SKIM, lane(LANES.out)]}
          ref={out}
          rotation={[0, Math.PI, 0]}
        >
          <GuideLine
            color={PLOT_COLORS.amber}
            lineWidth={6}
            points={UNIT_PATH}
          />
        </group>
        <group position={[-trip.start, SKIM, lane(LANES.back)]} ref={back}>
          <GuideLine
            color={PLOT_COLORS.pink}
            lineWidth={6}
            points={UNIT_PATH}
          />
        </group>
        <group
          position={[0, SKIM, lane(LANES.boat)]}
          ref={moved}
          rotation={[0, Math.PI, 0]}
        >
          <GuideLine
            color={PLOT_COLORS.teal}
            lineWidth={6}
            points={UNIT_PATH}
          />
        </group>
        <Length
          anchorX="center"
          color={PLOT_COLORS.amber}
          position={[-trip.start * 0.3, SKIM, lane(LANES.out)]}
        >
          <InlineMath math={quantity(trip.start)} />
        </Length>
        {returned ? (
          <Length
            anchorX="center"
            color={PLOT_COLORS.pink}
            position={[-trip.start + trip.back * 0.3, SKIM, lane(LANES.back)]}
          >
            <InlineMath math={quantity(trip.back)} />
          </Length>
        ) : null}
        <Length
          anchorX="right"
          color={PLOT_COLORS.teal}
          position={[-trip.travelled - 8, SKIM, lane(LANES.boat)]}
        >
          <InlineMath math={quantity(trip.travelled)} />
        </Length>
      </CameraBounds>
    </group>
  );
}
