import { useFrame } from "@react-three/fiber";
import { VelocityArrow } from "@repo/design-system/components/contents/physics/kinematics/arrow";
import { VectorLabel } from "@repo/design-system/components/contents/physics/vector/label";
import type { TeamsSchema } from "@repo/design-system/components/contents/physics/vector/tug/rope";
import { ropeForces } from "@repo/design-system/components/contents/physics/vector/tug/rope";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Puller } from "@repo/design-system/components/three/person/puller";
import { ROPE_HEIGHT } from "@repo/design-system/components/three/person/stance";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { FIGURE_COLORS } from "@repo/design-system/lib/material/figure";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group } from "three";

/** How far the first puller of each team stands from the rope's middle, and how far apart a team stands, in metres. */
const FIRST = 1.3;
const STEP = 0.85;

/** How far each puller stands off the rope, alternately to either side, in metres. */
const ASIDE = 0.32;

/** How long the strongest team's arrow is drawn, in metres, for eight pullers. */
const LONGEST = 5.5;

/** How high the teams' arrows and the net force's arrow fly, in metres: over the pullers' heads. */
const TEAM_HEIGHT = 2.95;
const NET_HEIGHT = 2.2;

/** The radius of the arrows, in metres. */
const THICK = 0.07;

/**
 * The size of a label's letters, how high a label stands over its arrow, and
 * how far each team's label starts from the ribbon, in metres: the left
 * team's label ends there and the right team's begins there, so the two never
 * meet however short their arrows are.
 */
const LETTERS = 0.3;
const RISE = 0.34;
const MIDDLE = 0.14;

/** How far the ribbon may move off the centre line before the round starts again, in metres. */
const WIN = 1.6;

/** How fast the rope moves for each newton of net force, in metres per second. */
const GIVE = 0.0009;

/** How long the round holds at the win line before it starts again, in seconds. */
const HOLD = 1.2;

/** How far the rope runs past the last puller of each team, in metres. */
const TAIL = 0.8;

/**
 * A tug of war on a playing field: two teams in teal and amber shirts lean
 * back on one rope, a red ribbon at its middle over the white centre line,
 * and the win lines marked on the grass either side. Over their heads the
 * left team's force (teal) and the right team's (amber) start at the
 * ribbon, each its team's size times one pull, and under them the net force
 * on the rope (violet), their sum. While the card plays, the rope gives
 * toward the stronger team until the ribbon reaches a win line. East is +x.
 */
export function TugScene({
  teams,
}: {
  readonly teams: typeof TeamsSchema.Type;
}) {
  const quantity = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const rope = useRef<Group>(null);
  const clock = useRef({ hold: 0, shift: 0 });
  const forces = ropeForces(teams);
  const scale = LONGEST / (8 * teams.pull);
  const widest = Math.max(teams.left, teams.right);
  const reach = FIRST + (widest - 1) * STEP + TAIL;
  const bounds = {
    x: { max: reach, min: -reach },
    y: { max: TEAM_HEIGHT + 0.5, min: 0 },
    z: { max: 0.8, min: -0.8 },
  };

  useVisualStop(() => {
    clock.current = { hold: 0, shift: 0 };
    rope.current?.position.set(0, 0, 0);
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    const step = simulationStep(delta);
    const time = clock.current;
    if (Math.abs(time.shift) >= WIN) {
      time.hold += step;
      if (time.hold > HOLD) {
        clock.current = { hold: 0, shift: 0 };
      }
    } else {
      time.shift = Math.max(
        -WIN,
        Math.min(WIN, time.shift + forces.net * GIVE * step)
      );
    }
    rope.current?.position.set(clock.current.shift, 0, 0);
  });

  const team = (count: number, side: -1 | 1, shirt: string) =>
    Arr.map(Arr.range(1, count), (place) => (
      <group
        key={`${side}:${place}`}
        position={[side * (FIRST + (place - 1) * STEP), 0, 0]}
        rotation={[0, side === -1 ? 0 : Math.PI, 0]}
      >
        <Puller
          aside={(place % 2 === 0 ? 1 : -1) * ASIDE}
          index={place}
          shirt={shirt}
        />
      </group>
    ));

  return (
    <group>
      <CameraBounds bounds={bounds}>
        <group ref={rope}>
          {team(teams.left, -1, PLOT_COLORS.teal)}
          {team(teams.right, 1, PLOT_COLORS.amber)}
          <mesh castShadow>
            <Sweep
              ends="round"
              path={[
                [-reach, ROPE_HEIGHT - 0.04, 0],
                [0, ROPE_HEIGHT - 0.02, 0],
                [reach, ROPE_HEIGHT - 0.04, 0],
              ]}
              radius={0.017}
            />
            <SurfaceMaterial
              color={FIGURE_COLORS.rope}
              repeat={[40, 1]}
              roughness={0.9}
              surface="winding"
            />
          </mesh>
          <mesh castShadow>
            <Sweep
              ends="round"
              path={[
                [0, ROPE_HEIGHT, 0],
                [0.02, ROPE_HEIGHT - 0.28, 0],
              ]}
              radius={[
                [0, 0.03],
                [1, 0.02],
              ]}
            />
            <SurfaceMaterial
              color={FIGURE_COLORS.ribbon}
              repeat={[1, 1]}
              roughness={0.6}
              surface="cloth"
            />
          </mesh>
          {forces.left !== 0 && (
            <VelocityArrow
              color={PLOT_COLORS.teal}
              from={[0, TEAM_HEIGHT, 0]}
              thick={THICK}
              to={[forces.left * scale, TEAM_HEIGHT, 0]}
            />
          )}
          {forces.right !== 0 && (
            <VelocityArrow
              color={PLOT_COLORS.amber}
              from={[0, TEAM_HEIGHT, 0]}
              thick={THICK}
              to={[forces.right * scale, TEAM_HEIGHT, 0]}
            />
          )}
          {forces.net !== 0 && (
            <VelocityArrow
              color={PLOT_COLORS.violet}
              from={[0, NET_HEIGHT, 0]}
              thick={THICK * 1.2}
              to={[forces.net * scale, NET_HEIGHT, 0]}
            />
          )}
          <VectorLabel
            anchor="right"
            color={PLOT_COLORS.teal}
            position={[-MIDDLE, TEAM_HEIGHT + RISE, 0]}
            size={LETTERS}
          >
            <InlineMath
              math={`F_L=${quantity(forces.left, "\\text{ N}", 0)}`}
            />
          </VectorLabel>
          <VectorLabel
            anchor="left"
            color={PLOT_COLORS.amber}
            position={[MIDDLE, TEAM_HEIGHT + RISE, 0]}
            size={LETTERS}
          >
            <InlineMath
              math={`F_R=${quantity(forces.right, "\\text{ N}", 0)}`}
            />
          </VectorLabel>
          <VectorLabel
            color={PLOT_COLORS.violet}
            position={[
              forces.net === 0 ? 0 : (forces.net * scale) / 2,
              NET_HEIGHT + RISE,
              0,
            ]}
            size={LETTERS}
          >
            <InlineMath
              math={`\\Sigma F=${quantity(forces.net, "\\text{ N}", 0)}`}
            />
          </VectorLabel>
        </group>
        <GuideLine
          color={getColor("WHITE")}
          lineWidth={3}
          points={[
            [0, 0.02, -1.2],
            [0, 0.02, 1.2],
          ]}
        />
        {Arr.map([-WIN, WIN], (x) => (
          <GuideLine
            color={getColor("WHITE")}
            dashed
            dashSize={0.2}
            gapSize={0.14}
            key={x}
            lineWidth={2.5}
            points={[
              [x, 0.02, -1.2],
              [x, 0.02, 1.2],
            ]}
          />
        ))}
      </CameraBounds>
    </group>
  );
}
