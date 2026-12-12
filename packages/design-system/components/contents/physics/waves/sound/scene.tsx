import { useFrame } from "@react-three/fiber";
import {
  loudPoints,
  twoSourceIntensity,
} from "@repo/design-system/components/contents/physics/waves/wave";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Letter } from "@repo/design-system/components/three/apparatus/force";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { Speaker } from "@repo/design-system/components/three/apparatus/speaker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Extent } from "@repo/design-system/components/three/instrument/extent";
import { Gauge } from "@repo/design-system/components/three/instrument/gauge";
import { GraphMarker } from "@repo/design-system/components/three/marker";
import { SoundField } from "@repo/design-system/components/three/optic/sound";
import { Walking } from "@repo/design-system/components/three/person/walk";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/** Wall seconds a crest takes to travel one wavelength: slowed from the real sound so the eye can follow it. */
const PERIOD_SECONDS = 0.9;

/** Wall seconds the student takes to walk the line one way, before turning back. */
const WALK_SECONDS = 9;

/** How much of the line the student walks, as a share of its drawn length. */
const WALKED = 0.95;

/** How far beyond the listening line the student walks, away from the loudspeakers, in metres. */
const BEYOND = 0.45;

/** The student's meter: how far it stands beside the student, how high its middle is, and its size, in metres. */
const METER = { aside: 0.6, height: 1.2, middle: 0.9, width: 0.32 } as const;

/** How tall the student stands, in metres, with room for the hair. */
const TALL = 1.75;

/** How high the middle of each woofer stands above the grass, in metres. */
const WOOFER_HEIGHT = 1;

/** How high over the grass the field of sound and the listening line are drawn, in metres, clear of the blades. */
const SHEET = 0.09;

/** How wide the loudness band is where the sound is loudest, in metres. */
const BAND = 0.7;

/**
 * How far each measured length is drawn from what it measures, in metres:
 * `d` behind the loudspeakers, clear of their cabinets as the camera sees
 * them lean, `L` in front of the near end of the line, and `x` beside the
 * loudness band. Then how far each letter stands past its arrow, and how
 * thick the arrows are.
 */
const MEASURE = {
  d: 0.85,
  l: 0.4,
  letter: 0.32,
  weight: 0.025,
  x: 0.12,
} as const;

/** How tall each letter is, in metres of the field. */
const LETTER = 0.34;

/** Which way the camera looks from the middle of the field: from the listeners' side, high above. Its distance is fitted to the frame. */
const VIEW = [0, 1.2, 1] as const;

/**
 * The loud point in the middle of the line and its neighbour nearer the
 * camera, or none while fewer than two lie on the line. The points run
 * along the line in order, as many on each side of the middle.
 */
const neighbours = (points: readonly number[]) => {
  const middle = Math.floor(points.length / 2);
  return Option.all([Arr.get(points, middle), Arr.get(points, middle + 1)]);
};

/**
 * Two loudspeakers on stands on a playing field, driven in step by one
 * signal generator, seen from above and to the side. The sound in front of
 * them is drawn as glowing crests that brighten where the waves from both
 * arrive in step and fade where they cancel, the listening line runs across
 * the field in front, the loudness along it is drawn as an amber band, and
 * each loud point on it is marked. A student walks the line and back with a
 * meter whose level rises at each loud point and falls between them. The
 * speakers' spacing `d`, the distance `L` to the line and the spacing `x`
 * of two neighbouring loud points are drawn on the field. Changing the
 * frequency changes the wavelength, and with it the spacing of the loud points.
 */
export function SoundScene({
  distance,
  separation,
  wavelength,
}: {
  /** How far in front of the loudspeakers the listening line runs, in metres. */
  readonly distance: number;
  /** How far apart the loudspeakers stand, in metres. */
  readonly separation: number;
  /** The sound's wavelength, in metres. */
  readonly wavelength: number;
}) {
  const clock = useSimulationClock(0);
  const walker = useRef<Group>(null);
  const facing = useRef<Group>(null);
  const reach = separation * 2.2;
  const half = separation / 2;
  const sources = [
    [0, -half],
    [0, half],
  ] as const;
  const setup = { distance, separation, wavelength };
  const points = loudPoints(setup, reach);
  const pair = neighbours(points);
  const phase = () => (clock.time.current / PERIOD_SECONDS) * Math.PI * 2;
  const span = 2 * reach * WALKED;
  const walked = () => (clock.time.current / WALK_SECONDS) * span;
  const along = () => {
    const lap = (clock.time.current / WALK_SECONDS) % 2;
    const share = lap < 1 ? lap : 2 - lap;
    return (share * 2 - 1) * reach * WALKED;
  };
  const ruler = distance - BAND - MEASURE.x;
  const lifted = SHEET + 0.03;

  useFrame((_, delta) => {
    clock.advance(delta);
    if (walker.current) {
      walker.current.position.z = along();
    }
    if (facing.current) {
      const forward = (clock.time.current / WALK_SECONDS) % 2 < 1;
      facing.current.rotation.y = forward ? -Math.PI / 2 : Math.PI / 2;
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[
          distance / 2 + VIEW[0] * distance,
          VIEW[1] * distance,
          VIEW[2] * distance,
        ]}
        cameraTarget={[distance / 2, 0, 0]}
        fov={32}
        framing="content"
        maxPolarAngle={Math.PI * 0.45}
      />
      <CameraBounds
        bounds={{
          x: { max: distance, min: -0.2 },
          y: { max: WOOFER_HEIGHT + 0.3, min: 0 },
          z: { max: reach, min: -reach },
        }}
      >
        {Arr.map(sources, ([x, z]) => (
          <group key={z} position={[x, 0, z]}>
            <Speaker height={WOOFER_HEIGHT} />
          </group>
        ))}
        <group position={[0, SHEET, 0]}>
          <SoundField
            band={BAND}
            crest={getColor("WHITE")}
            line={distance}
            loud={PLOT_COLORS.amber}
            phase={phase}
            sources={sources}
            span={[-0.2, distance + 1.2, -reach - 0.6, reach + 0.6]}
            wavelength={wavelength}
          />
        </group>
        <GuideLine
          color={getColor("WHITE")}
          lineWidth={2.5}
          points={[
            [distance, SHEET + 0.01, -reach],
            [distance, SHEET + 0.01, reach],
          ]}
        />
        {Arr.map(points, (point) => (
          <GraphMarker
            color={PLOT_COLORS.amber}
            key={point}
            position={[distance, SHEET + 0.02, point]}
            radius={0.07}
          />
        ))}
        {Option.match(pair, {
          onNone: () => null,
          onSome: ([from, to]) => (
            <group>
              <Extent
                color={PLOT_COLORS.amber}
                from={[ruler, lifted, from]}
                to={[ruler, lifted, to]}
                weight={MEASURE.weight}
              />
              <Letter
                color={PLOT_COLORS.amber}
                position={[ruler - MEASURE.letter, SHEET, (from + to) / 2]}
                size={LETTER}
              >
                <InlineMath math="x" />
              </Letter>
            </group>
          ),
        })}
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: {
            max: distance + BEYOND + METER.aside + METER.width / 2,
            min: distance + BEYOND - 0.25,
          },
          y: { max: TALL, min: 0 },
          z: { max: reach, min: -reach },
        }}
      >
        <group position={[distance + BEYOND, 0, 0]} ref={walker}>
          <group ref={facing}>
            <Walking stride={walked} />
          </group>
          <group position={[METER.aside, METER.middle, 0]}>
            <Gauge
              color={PLOT_COLORS.teal}
              height={METER.height}
              level={() => twoSourceIntensity(setup, along())}
              width={METER.width}
            />
          </group>
        </group>
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: -MEASURE.d, min: -MEASURE.d - MEASURE.letter },
          y: { max: lifted, min: 0 },
          z: { max: half, min: -half },
        }}
      >
        <Extent
          color={PLOT_COLORS.pink}
          from={[-MEASURE.d, lifted, -half]}
          to={[-MEASURE.d, lifted, half]}
          weight={MEASURE.weight}
        />
        <Letter
          color={PLOT_COLORS.pink}
          position={[-MEASURE.d - MEASURE.letter, SHEET, 0]}
          size={LETTER}
        >
          <InlineMath math="d" />
        </Letter>
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: distance, min: 0 },
          y: { max: lifted, min: 0 },
          z: {
            max: reach + MEASURE.l + MEASURE.letter,
            min: reach + MEASURE.l,
          },
        }}
      >
        <Extent
          color={PLOT_COLORS.pink}
          from={[0, lifted, reach + MEASURE.l]}
          to={[distance, lifted, reach + MEASURE.l]}
          weight={MEASURE.weight}
        />
        <Letter
          color={PLOT_COLORS.pink}
          position={[distance / 2, SHEET, reach + MEASURE.l + MEASURE.letter]}
          size={LETTER}
        >
          <InlineMath math="L" />
        </Letter>
      </CameraBounds>
    </group>
  );
}
