import { useFrame } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type { Descent } from "@repo/design-system/components/contents/physics/renewable-energy/lamp/drop";
import {
  bagHeight,
  DROP_HEIGHT,
  descentSeconds,
  dropPower,
} from "@repo/design-system/components/contents/physics/renewable-energy/lamp/drop";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { Rule } from "@repo/design-system/components/three/apparatus/rule";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  BAG_HEIGHT,
  GravityLamp,
  LAMP_CORD,
  SandBag,
} from "@repo/design-system/components/three/energy/lamp";
import { RoomWall } from "@repo/design-system/components/three/energy/room";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { ruleMarks } from "@repo/design-system/components/three/print/rule";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useMemo, useRef, useState } from "react";
import type { Group } from "three";

/** Where the lamp's hook is screwed into the wall, in metres from the floor below the middle of the view. */
const HOOK = [-0.32, 2.62, 0] as const;

/** Where the cord leaves the lamp, and so where the bag hangs below it. */
const CORD = [
  HOOK[0] + LAMP_CORD[0],
  HOOK[1] + LAMP_CORD[1],
  HOOK[2] + LAMP_CORD[2],
] as const;

/** Where the height rule stands, in the block on the floor against the wall. */
const RULE_AT = [0.42, 0, 0.16] as const;

/** The rule's board: how long and how wide it is, and how high its foot stands its zero above the floor. */
const BOARD = { foot: 0.06, long: 2.1, wide: 0.09 } as const;

/** How many wall seconds a whole descent plays in, sped up from minutes. */
const PLAY_SECONDS = 7;

/** How long the bag rests on the floor before it is lifted again, in wall seconds. */
const HOLD_SECONDS = 1.2;

/** How far down its drop the bag stands in the still frame, before the card plays. */
const STILL_SHARE = 0.35;

/** The brightest power on offer, which lights the lamp at full glow. */
const BRIGHTEST = dropPower("fast");

/** What the camera keeps in frame: the lamp, the bag's whole drop, and the rule. */
const FRAME = {
  x: { max: 0.72, min: -0.72 },
  y: { max: 2.7, min: 0 },
  z: { max: 0.36, min: 0 },
} as const;

/** How far down its drop the bag is, from 0 under the lamp to 1 on the floor, after `time` wall seconds of play. */
function dropShare(time: number) {
  return Math.min((time % (PLAY_SECONDS + HOLD_SECONDS)) / PLAY_SECONDS, 1);
}

/**
 * A gravity lamp in a dark room: the lamp hangs from a hook on the wall, a
 * 12 kg bag of sand hangs from its cord and sinks 1.8 m to the floor while
 * the card plays, and the LED shines as brightly as the power the sinking
 * bag hands over. A rule beside it reads the bag's height off the floor.
 *
 * @param descent - How slowly the gear lets the bag sink
 */
export function LampScene({ descent }: { readonly descent: Descent }) {
  const { advance, playing } = useSimulationClock(0);
  const bag = useRef<Group>(null);
  const cord = useRef<Group>(null);
  const marker = useRef<Group>(null);
  const [lit, setLit] = useState(true);
  const [height, setHeight] = useState(DROP_HEIGHT * (1 - STILL_SHARE));
  const format = usePrintNumber();
  const ink = useLabelInk();
  const sheet = useMemo(
    () => ({
      height: BOARD.long,
      marks: ruleMarks(
        {
          from: [BOARD.wide / 2, -BOARD.long / 2],
          scale: {
            from: BOARD.foot,
            major: 0.5,
            minor: 0.1,
            to: BOARD.foot + BOARD.long,
          },
          side: 1,
          to: [BOARD.wide / 2, BOARD.long / 2],
        },
        format,
        {
          ink: INSTRUMENT_COLORS.graphite,
          major: BOARD.wide * 0.42,
          minor: BOARD.wide * 0.22,
          size: BOARD.wide * 0.42,
          width: BOARD.wide * 0.03,
        }
      ),
      width: BOARD.wide,
    }),
    [format]
  );

  useFrame((_, delta) => {
    const time = advance(delta);
    const share = playing || time > 0 ? dropShare(time) : STILL_SHARE;
    const bottom = bagHeight(descent, share * descentSeconds(descent));
    if (bag.current && cord.current && marker.current) {
      bag.current.position.y = bottom;
      cord.current.scale.y = Math.max(CORD[1] - bottom - BAG_HEIGHT, 0.001);
      marker.current.position.y = bottom;
    }
    const glowing = share < 1;
    if (glowing !== lit) {
      setLit(glowing);
    }
    const shown = Math.round(bottom * 20) / 20;
    if (shown !== height) {
      setHeight(shown);
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0.9, 1.55, 4.4]}
        cameraTarget={[0, 1.3, 0.1]}
        fov={34}
        framing="content"
        maxDistance={8}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minDistance={1.5}
      />
      <CameraBounds bounds={FRAME}>
        <group position={HOOK}>
          <GravityLamp glow={lit ? dropPower(descent) / BRIGHTEST : 0} />
        </group>
        <group position={CORD} ref={cord}>
          <mesh castShadow>
            <Sweep
              path={[
                [0, 0, 0],
                [0, -1, 0],
              ]}
              radius={0.0028}
            />
            <Matter color={MACHINE_COLORS.hemp} of="cloth" />
          </mesh>
        </group>
        <group position={[CORD[0], 0, CORD[2]]} ref={bag}>
          <SandBag />
        </group>
        <group position={RULE_AT}>
          <Rule sheet={sheet} stands="end" />
        </group>
      </CameraBounds>
      <CameraBounds exclude>
        <RoomWall high={3.4} wide={14} />
        <group ref={marker}>
          <ArrowHelper
            arrowSize={0.05}
            color={PLOT_COLORS.teal}
            from={[RULE_AT[0] - 0.3, 0, RULE_AT[2] + 0.02]}
            lineWidth={3}
            to={[RULE_AT[0] - BOARD.wide / 2 - 0.01, 0, RULE_AT[2] + 0.02]}
          />
          <ThreeLabel
            anchorX="left"
            color={ink}
            position={[
              RULE_AT[0] + BOARD.wide / 2 + 0.05,
              0,
              RULE_AT[2] + 0.02,
            ]}
          >
            <InlineMath math={`h=${format(height, 2)}\\text{ m}`} />
          </ThreeLabel>
        </group>
      </CameraBounds>
    </group>
  );
}
