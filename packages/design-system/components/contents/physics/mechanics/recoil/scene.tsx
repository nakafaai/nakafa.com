import { useFrame } from "@react-three/fiber";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Force } from "@repo/design-system/components/three/apparatus/force";
import {
  BORE,
  Bullet,
  MUZZLE,
  Rifle,
} from "@repo/design-system/components/three/apparatus/rifle";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Aiming,
  HIP,
  POCKET,
} from "@repo/design-system/components/three/person/aim";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useRef, useState } from "react";
import type { Group } from "three";

/** Wall seconds the student stands still between coming back upright and the next shot. */
const REST = 0.5;

/**
 * How much slower than life the shot plays: the shoulder stops the rifle in
 * a few hundredths of a second, drawn here over about two seconds, so the
 * momenta and the shoulder's force stay long enough to read.
 */
const SLOW = 60;

/** Wall seconds the student takes to come back upright after the rifle stops, before the next shot. */
const RECOVER = 0.9;

/** Where a paused or reset card stands in the shot: just after firing, while both momenta show. */
const START = 0.2;

/** How long the momentum arrows are drawn, equal for the bullet and the rifle as their momenta are, in metres. */
const MOMENTUM = 0.42;

/** How long the shoulder's force is drawn, in metres. */
const PUSH = 0.32;

/** How high above the bore the momentum arrows run, in metres, clear of the head. */
const ABOVE = 0.42;

/** How tall the letters of the teaching layer are, in metres. */
const LETTER = 0.12;

/** The arrows are drawn larger than a bench rig's, to read against a person. */
const ARROW_SCALE = 1.6;

/** Where the camera looks from: the shooter's right, a little ahead and above, its distance fitted to the frame. */
const VIEW = [0.25, 0.1, 1] as const;

/** A point of the teaching layer, given in metres and drawn in its scaled group. */
function arrowAt(x: number, y: number, z: number) {
  return [x / ARROW_SCALE, y / ARROW_SCALE, z / ARROW_SCALE] as const;
}

/**
 * A student fires a rifle standing in a field. The bullet leaves the muzzle
 * and the rifle kicks back into the shoulder, which rocks back with it and
 * stops it over `stop` metres, slowed down `SLOW` times so the kick can be
 * seen. Just after the shot the bullet's and the rifle's momenta are drawn
 * as equal and opposite arrows `p`; while the shoulder stops the rifle its
 * force `F` pushes the butt forward.
 */
export function RecoilScene({
  speed,
  stop,
  velocity,
}: {
  /** The bullet's speed, in m s⁻¹. */
  readonly speed: number;
  /** How far the shoulder takes to stop the rifle, in metres. */
  readonly stop: number;
  /** The rifle's speed just after the shot, in m s⁻¹. */
  readonly velocity: number;
}) {
  const clock = useSimulationClock(START);
  const upper = useRef<Group>(null);
  const bullet = useRef<Group>(null);
  // Which arrows show: the momenta just after the shot, the shoulder's force while it stops the rifle.
  const [shown, setShown] = useState({ momenta: true, push: true });
  // The rifle stops evenly: it takes twice the stopping distance over the speed it starts with.
  const halt = ((2 * stop) / velocity) * SLOW;
  const lever = POCKET[1] - HIP[1];

  useFrame((_, delta) => {
    const time = clock.advance(delta) % (halt + RECOVER + REST);
    const share = Math.min(time / halt, 1);
    const settle = Math.min(Math.max((time - halt) / RECOVER, 0), 1);
    const back =
      stop * (1 - (1 - share) ** 2) * (1 - settle * settle * (3 - 2 * settle));
    upper.current?.rotation.set(0, 0, back / lever);
    const flown = (speed * time) / SLOW;
    if (bullet.current !== null) {
      bullet.current.position.set(
        POCKET[0] + MUZZLE + flown,
        POCKET[1] + BORE,
        POCKET[2]
      );
      bullet.current.visible = flown < 3;
    }
    const momenta = time < halt * 0.9;
    const push = share < 1;
    if (momenta !== shown.momenta || push !== shown.push) {
      setShown({ momenta, push });
    }
  });

  const bore = POCKET[1] + BORE;
  const muzzle = POCKET[0] + MUZZLE;

  return (
    <group>
      <CameraControls
        cameraPosition={[0.6 + VIEW[0] * 5, 1 + VIEW[1] * 5, VIEW[2] * 5]}
        cameraTarget={[0.6, 1, 0]}
        fov={30}
        framing="content"
      />
      <CameraBounds
        bounds={{
          x: { max: muzzle + MOMENTUM, min: -0.3 },
          y: { max: bore + ABOVE + LETTER / 2, min: 0 },
          z: { max: 0.2, min: -0.2 },
        }}
      >
        <Aiming upper={upper}>
          <group position={POCKET}>
            <Rifle />
          </group>
          {shown.push ? (
            <group scale={ARROW_SCALE}>
              <Force
                color={PLOT_COLORS.orange}
                from={arrowAt(
                  POCKET[0] - 0.02,
                  POCKET[1] - 0.1,
                  POCKET[2] + 0.12
                )}
                size={LETTER / ARROW_SCALE}
                to={arrowAt(
                  POCKET[0] - 0.02 + PUSH,
                  POCKET[1] - 0.1,
                  POCKET[2] + 0.12
                )}
              >
                <InlineMath math="F" />
              </Force>
            </group>
          ) : null}
        </Aiming>
        <group ref={bullet}>
          <Bullet />
        </group>
        {shown.momenta ? (
          <group scale={ARROW_SCALE}>
            <Force
              color={PLOT_COLORS.pink}
              from={arrowAt(muzzle, bore + ABOVE, POCKET[2])}
              size={LETTER / ARROW_SCALE}
              to={arrowAt(muzzle + MOMENTUM, bore + ABOVE, POCKET[2])}
            >
              <InlineMath math="p" />
            </Force>
            <Force
              color={PLOT_COLORS.teal}
              from={arrowAt(POCKET[0] + 0.3, bore + ABOVE, POCKET[2])}
              size={LETTER / ARROW_SCALE}
              to={arrowAt(POCKET[0] + 0.3 - MOMENTUM, bore + ABOVE, POCKET[2])}
            >
              <InlineMath math="p" />
            </Force>
          </group>
        ) : null}
      </CameraBounds>
    </group>
  );
}
