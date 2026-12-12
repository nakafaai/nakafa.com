import { useFrame } from "@react-three/fiber";
import { loudPoints } from "@repo/design-system/components/contents/physics/waves/wave";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { Speaker } from "@repo/design-system/components/three/apparatus/speaker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { GraphMarker } from "@repo/design-system/components/three/marker";
import { SoundField } from "@repo/design-system/components/three/optic/sound";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";

/** Wall seconds a crest takes to travel one wavelength: slowed from the real sound so the eye can follow it. */
const PERIOD_SECONDS = 0.9;

/** How high the middle of each woofer stands above the grass, in metres. */
const WOOFER_HEIGHT = 1;

/** How high over the grass the field of sound and the listening line are drawn, in metres, clear of the blades. */
const SHEET = 0.09;

/** How wide the loudness band is where the sound is loudest, in metres. */
const BAND = 0.7;

/** Which way the camera looks from the middle of the field: from the listeners' side, high above. Its distance is fitted to the frame. */
const VIEW = [0, 1.2, 1] as const;

/**
 * Two loudspeakers on stands on a playing field, driven in step by one
 * signal generator, seen from above and to the side. The sound in front of
 * them is drawn as glowing crests that brighten where the waves from both
 * arrive in step and fade where they cancel, the listening line runs across
 * the field in front, the loudness along it is drawn as an amber band, and
 * each loud point on it is marked. Changing the frequency changes the
 * wavelength, and with it the spacing of the loud points.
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
  const reach = separation * 2.2;
  const half = separation / 2;
  const sources = [
    [0, -half],
    [0, half],
  ] as const;
  const points = loudPoints({ distance, separation, wavelength }, reach);
  const phase = () => (clock.time.current / PERIOD_SECONDS) * Math.PI * 2;

  useFrame((_, delta) => {
    clock.advance(delta);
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
          x: { max: distance + 0.4, min: -0.3 },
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
      </CameraBounds>
    </group>
  );
}
