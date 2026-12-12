import { useFrame } from "@react-three/fiber";
import {
  cliffDrop,
  heightOfThrown,
} from "@repo/design-system/components/contents/physics/mechanics/force";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  Ball,
  Strobe,
} from "@repo/design-system/components/three/apparatus/ball";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Cliff } from "@repo/design-system/components/three/habitat/cliff";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Sea } from "@repo/design-system/components/three/stage/sea";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import { useMemo, useRef } from "react";
import type { Group, InstancedMesh } from "three";
import { Matrix4 } from "three";

/**
 * The balls' radius, in metres: a size-5 football is 0.11 m, which would
 * be a speck beside a 15 m cliff, so each ball is drawn about four and a
 * half times its size, as a marker that keeps its true motion: 12 CSS px
 * across or more on a phone.
 */
const RADIUS = 0.5;

/**
 * How far past the edge each ball leaves the cliff, in metres: A from the
 * edge, B a little along the drop. The face never stands out past its edge
 * (`recessAt` is never below 0), so both fall clear of the rock.
 */
const LEAVE = { first: 1.3, second: 3.8 } as const;

/** The fewest CSS pixels a ball's name is drawn at: as large as the scale's heights read. */
const NAME_PIXELS = 18;

/** The time between the strobe's flashes, in seconds. */
const FLASH = 0.25;

/** The most strobe images one ball leaves: the longest fall in a lesson lasts under 5 s. */
const IMAGES = 24;

/** How far out from the edge the height scale stands, in metres. */
const SCALE = 6.4;

/** How far apart the marks of the height scale stand, in metres. */
const MARK = 5;

/** The cliff behind the lab: how far its foot reaches under the sea and its coast and top run, in metres. */
const COAST = { along: 600, back: 300, bay: 500, foot: 6, seed: 5 } as const;

/** Which way the camera looks from the middle of the lab: out over the sea, along the coast, a little above the edge. Its distance is fitted to the frame. */
const VIEW = [0.42, 0.12, 1] as const;

/** One ball as the scene draws it: its colour, its name and how far past the edge it falls. */
const ThrownSchema = Schema.Struct({
  color: Schema.String,
  name: Schema.String,
  x: Schema.Finite,
});
type Thrown = typeof ThrownSchema.Type;

/**
 * Two balls leave the edge of a sea cliff on one clock: A thrown straight
 * up, B let go from rest after its delay. Each falls past the edge into the
 * sea at the pace real gravity gives, and a strobe leaves a faint image of
 * each every quarter second, so a still frame shows both journeys. A scale
 * of heights stands beside them, a dashed line marks the edge's height, and
 * a paused card shows both balls in the sea with their whole paths.
 */
export function CliffScene({
  delay,
  gravity,
  height,
  names,
  speed,
}: {
  /** How long after A's throw B is let go, in seconds. */
  readonly delay: number;
  /** The gravitational acceleration, in m s⁻². */
  readonly gravity: number;
  /** The height of the edge above the sea, in metres. */
  readonly height: number;
  /** What the two balls are called. */
  readonly names: readonly [string, string];
  /** The speed A is thrown up at, in m s⁻¹. */
  readonly speed: number;
}) {
  const drop = cliffDrop({ delay, gravity, height, speed });
  const end = Math.max(drop.first, drop.second);
  const { advance } = useTimeline(0, end);
  const balls = useRef<(Group | null)[]>([]);
  const images = [useRef<InstancedMesh>(null), useRef<InstancedMesh>(null)];
  const spot = useMemo(() => new Matrix4(), []);
  const drawn = useRef(-1);
  const crag = useMemo(() => ({ ...COAST, height }), [height]);
  const thrown: readonly [Thrown, Thrown] = [
    { color: PLOT_COLORS.pink, name: names[0], x: LEAVE.first },
    { color: PLOT_COLORS.teal, name: names[1], x: LEAVE.second },
  ];
  const marks = Arr.makeBy(
    Math.floor(drop.peak / MARK) + 1,
    (index) => index * MARK
  );

  /** Each ball's height above the sea at `time` after A's throw, never below the water. */
  const heightsAt = (time: number) =>
    [
      Math.max(heightOfThrown({ gravity, height, speed }, time), 0),
      Math.max(
        height - 0.5 * gravity * Math.min(Math.max(time - delay, 0), end) ** 2,
        0
      ),
    ] as const;

  useFrame((_, delta) => {
    const now = advance(delta);
    const [first, second] = heightsAt(now);
    balls.current[0]?.position.set(LEAVE.first, first + RADIUS, 0);
    balls.current[1]?.position.set(LEAVE.second, second + RADIUS, 0);
    const flashes = Math.min(IMAGES, Math.floor(now / FLASH + 1e-6) + 1);
    if (flashes === drawn.current) {
      return;
    }
    drawn.current = flashes;
    Arr.forEach(images, (image, index) => {
      const mesh = image.current;
      if (mesh === null) {
        return;
      }
      const start = index === 0 ? 0 : delay;
      const shown = Arr.filter(
        Arr.makeBy(flashes, (flash) => flash * FLASH),
        (time) =>
          time >= start && time <= (index === 0 ? drop.first : drop.second)
      );
      Arr.forEach(shown, (time, slot) => {
        mesh.setMatrixAt(
          slot,
          spot.makeTranslation(
            thrown[index]?.x ?? 0,
            (heightsAt(time)[index] ?? 0) + RADIUS,
            0
          )
        );
      });
      mesh.count = shown.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[
          SCALE / 2 + VIEW[0] * drop.peak * 3,
          drop.peak / 2 + VIEW[1] * drop.peak * 3,
          VIEW[2] * drop.peak * 3,
        ]}
        cameraTarget={[SCALE / 2, drop.peak / 2, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <Sea level={0} swell={1.6} />
      <CameraBounds exclude>
        <Cliff crag={crag} />
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: SCALE + 0.6, min: -2.4 },
          y: { max: drop.peak + 1.2, min: -0.4 },
          z: { max: 0.5, min: -0.5 },
        }}
      >
        <GuideLine
          color={PLOT_COLORS.amber}
          dashed
          dashSize={0.5}
          gapSize={0.35}
          lineWidth={2}
          opacity={0.85}
          points={[
            [0, height, 0],
            [SCALE, height, 0],
          ]}
        />
        <GuideLine
          color={PLOT_COLORS.amber}
          lineWidth={2.5}
          points={[
            [SCALE, 0, 0],
            [SCALE, Math.floor(drop.peak / MARK) * MARK, 0],
          ]}
        />
        {Arr.map(marks, (mark) => (
          <group key={mark}>
            <GuideLine
              color={PLOT_COLORS.amber}
              lineWidth={2.5}
              points={[
                [SCALE - 0.35, mark, 0],
                [SCALE, mark, 0],
              ]}
            />
            <ThreeLabel
              anchorX="left"
              anchorY="middle"
              color={PLOT_COLORS.amber}
              fontSize="compact"
              position={[SCALE + 0.25, mark, 0]}
            >
              <InlineMath math={`${mark}\\text{ m}`} />
            </ThreeLabel>
          </group>
        ))}
        {Arr.map(thrown, (ball, index) => (
          <group key={ball.name}>
            <Strobe
              color={ball.color}
              count={IMAGES}
              images={images[index] ?? images[0]}
              radius={RADIUS}
            />
            <group
              ref={(group) => {
                balls.current[index] = group;
              }}
            >
              <Ball color={ball.color} radius={RADIUS} />
              <ThreeLabel
                anchorX="center"
                anchorY="bottom"
                color={ball.color}
                fontSize="compact"
                minimumFontSize={NAME_PIXELS}
                position={[0, RADIUS + 0.35, 0]}
              >
                <InlineMath math={ball.name} />
              </ThreeLabel>
            </group>
          </group>
        ))}
      </CameraBounds>
    </group>
  );
}
