import { useFrame } from "@react-three/fiber";
import { BENCH_LABEL } from "@repo/design-system/components/contents/chemistry/label";
import type { DriveSchema } from "@repo/design-system/components/contents/physics/measure/area/drive";
import {
  brakingAt,
  driveAt,
  driveDuration,
  postsAlong,
  roadSpan,
} from "@repo/design-system/components/contents/physics/measure/area/drive";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Delineator } from "@repo/design-system/components/three/stage/delineator";
import { Road } from "@repo/design-system/components/three/stage/road";
import { TrafficSignal } from "@repo/design-system/components/three/stage/signal";
import { Hatchback } from "@repo/design-system/components/three/vehicle/car";
import { getColor } from "@repo/design-system/lib/color";
import { Array as Arr } from "effect";
import { useMemo, useRef } from "react";
import type { Group } from "three";

/** Wall seconds per second of the drive, so a long drive plays in a few seconds. */
const PACE = 0.5;

/** The road, in metres: two lanes, and the dashes of its centre line. */
const ROAD = { dash: 3, lane: 3.5, spacing: 9 } as const;

/** Where the car drives across the road: the middle of the left lane, as traffic keeps left. */
const LANE = -ROAD.lane / 2;

/** How far the car's nose stands ahead of its middle, in metres. */
const NOSE = 2.02;

/** Where the posts and the signals stand across the road: in the far verge. */
const VERGE = -(ROAD.lane + 0.9);

/** A post's distance written over its top, in metres: how high, how large, and the halo round it. */
const LABEL = { height: 1.45, outline: 0.021, size: 0.42 } as const;

/** How many times the graph under the road redraws over one drive. */
const GRAPH_STEPS = 96;

/** How far apart the posts stand: close enough that one is always in sight beside the car. */
function postStep(span: number) {
  return span <= 600 ? 10 : 20;
}

/**
 * The drive on a country road, filmed from the right verge: the car stays in
 * the middle of the frame as a tracking shot keeps it, while the road, its
 * centre line, the distance posts and the traffic signals slide past, each
 * post labelled with its distance from where the car started. The car's
 * wheels turn with the distance it drives and its brake lights come on while
 * it slows down; driving backward it reverses. The first signal shows green,
 * since the car pulls away from it, and a drive that comes to rest ahead of
 * where it began ends at a second signal showing red.
 *
 * Paused, the scene stands at the end of the drive. Playing, it runs from the
 * start, rests on the end, and starts again; `onTime` hears how far the drive
 * has got, in steps, so the graph under the road draws along with it.
 *
 * @param drive - The drive: its starting velocity and its stretches
 * @param onTime - Hears how far the drive has got, in seconds
 */
export function DriveScene({
  drive,
  onTime,
}: {
  readonly drive: typeof DriveSchema.Type;
  readonly onTime: (time: number) => void;
}) {
  const quantity = useQuantity();
  const duration = driveDuration(drive);
  const { advance } = useTimeline(0, duration * PACE);
  const span = useMemo(() => roadSpan(drive), [drive]);
  const posts = useMemo(
    () =>
      postsAlong(
        span.nearest,
        span.farthest,
        postStep(span.farthest - span.nearest)
      ),
    [span]
  );
  const final = useMemo(() => driveAt(drive, duration), [drive, duration]);
  const moment = useRef({ travelled: final.travelled, velocity: 0 });
  const time = useRef(duration);
  const sent = useRef(duration);
  const world = useRef<Group>(null);
  const road = useRef<Group>(null);

  useFrame((_, delta) => {
    time.current = advance(delta) / PACE;
    driveAt(drive, time.current, moment.current);
    const travelled = moment.current.travelled;
    world.current?.position.setX(-travelled);
    road.current?.position.setX(
      -(((travelled % ROAD.spacing) + ROAD.spacing) % ROAD.spacing)
    );
    const step = duration / GRAPH_STEPS;
    const shown =
      time.current >= duration
        ? duration
        : Math.floor(time.current / step) * step;
    if (shown !== sent.current) {
      sent.current = shown;
      onTime(shown);
    }
  });

  return (
    <>
      <CameraControls
        cameraPosition={[-5.6, 4.2, 8.8]}
        cameraTarget={[-1.8, 0.7, -1.8]}
        enablePan={false}
        fov={32}
        maxDistance={22}
        maxPolarAngle={Math.PI * 0.46}
        minDistance={7}
      />
      <group ref={road}>
        <Road dash={ROAD.dash} spacing={ROAD.spacing} width={ROAD.lane * 2} />
      </group>
      <group position={[-NOSE, 0, LANE]}>
        <Hatchback
          braking={() => brakingAt(drive, time.current)}
          travel={() => moment.current.travelled}
        />
      </group>
      <group ref={world}>
        {Arr.map(posts, (post) => (
          <group key={post} position={[post, 0, VERGE]}>
            <Delineator />
            <ThreeLabel
              anchorX="center"
              anchorY="bottom"
              color={getColor("ZINC", 900)}
              {...BENCH_LABEL}
              fontSize={LABEL.size}
              outlineColor={getColor("WHITE")}
              outlineWidth={LABEL.outline}
              position={[0, LABEL.height, 0]}
            >
              <InlineMath math={quantity(post, "\\text{ m}", 0)} />
            </ThreeLabel>
          </group>
        ))}
        <group position={[0.6, 0, VERGE - 0.5]}>
          <TrafficSignal lit="green" />
        </group>
        {final.velocity === 0 && final.travelled > 0 ? (
          <group position={[final.travelled + 0.6, 0, VERGE - 0.5]}>
            <TrafficSignal lit="red" />
          </group>
        ) : null}
      </group>
    </>
  );
}
