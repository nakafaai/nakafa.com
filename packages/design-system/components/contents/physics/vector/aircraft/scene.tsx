import { VelocityArrow } from "@repo/design-system/components/contents/physics/kinematics/arrow";
import type { CrosswindSchema } from "@repo/design-system/components/contents/physics/vector/aircraft/drift";
import {
  bearingVector,
  groundVelocity,
  sideLabel,
} from "@repo/design-system/components/contents/physics/vector/aircraft/drift";
import { VectorLabel } from "@repo/design-system/components/contents/physics/vector/label";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Farmland } from "@repo/design-system/components/three/habitat/farmland";
import {
  AIRLINER_LENGTH,
  Airliner,
} from "@repo/design-system/components/three/vehicle/airliner";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";

/** How high the airliner flies over the farmland, in metres: low on its approach, where a crosswind matters most. */
const ALTITUDE = 450;

/** How long each velocity is drawn for each km/h, in metres. */
const SCALE = 0.2;

/** How thick a velocity's arrow is, in metres. */
const THICK = 1.3;

/** How far each wingtip reaches from the fuselage's axis, in km/h of the map. */
const SPAN = 18 / SCALE;

/** The size of a label's letters, and how far a label stands from its arrow, in metres. */
const LETTERS = 5.5;
const GAP = 9;

/** A point of the map, in km/h east and north of the nose, as a point of the scene at the airliner's height. */
function placed({
  east,
  north,
}: {
  readonly east: number;
  readonly north: number;
}) {
  return [east * SCALE, 0, -north * SCALE] as const;
}

/**
 * The airliner in its crosswind, seen from above and behind its left wing:
 * it points its nose along its heading, and from the nose its air velocity
 * (teal) and the wind (amber) add tip to tail into its velocity over the
 * ground (violet), along which the dashed track runs; the farmland far
 * below slides past along that track. East is +x and north is -z, and the
 * nose stands at the origin.
 */
export function CrosswindScene({
  flight,
  heading,
}: {
  readonly flight: typeof CrosswindSchema.Type;
  readonly heading: number;
}) {
  const quantity = useQuantity();
  const ground = groundVelocity(flight, heading);
  const air = bearingVector(flight.airspeed, heading);
  const nose = { east: 0, north: 0 };
  const sum = { east: ground.east, north: ground.north };
  const gap = GAP / SCALE;
  const labels = {
    air: sideLabel(nose, air, sum, gap),
    ground: sideLabel(nose, sum, air, gap),
    wind: sideLabel(air, sum, nose, gap),
  };
  const back = AIRLINER_LENGTH / SCALE;
  const length = Math.max(ground.speed, 1);
  const track = [
    placed({
      east: (-ground.east / length) * back * 1.4,
      north: (-ground.north / length) * back * 1.4,
    }),
    placed({ east: ground.east * 1.12, north: ground.north * 1.12 }),
  ];
  const turn = (heading * Math.PI) / 180;
  const marks = [
    nose,
    air,
    sum,
    labels.air,
    labels.ground,
    labels.wind,
    {
      east: -Math.sin(turn) * back,
      north: -Math.cos(turn) * back,
    },
    ...Arr.map([-1, 1], (side) => ({
      east: (-Math.sin(turn) * back) / 2 + side * Math.cos(turn) * SPAN,
      north: (-Math.cos(turn) * back) / 2 - side * Math.sin(turn) * SPAN,
    })),
  ];
  const room = gap * 0.9;
  const bounds = {
    x: {
      max: (Math.max(...Arr.map(marks, (mark) => mark.east)) + room) * SCALE,
      min: (Math.min(...Arr.map(marks, (mark) => mark.east)) - room) * SCALE,
    },
    y: { max: 6, min: -3 },
    z: {
      max: -(Math.min(...Arr.map(marks, (mark) => mark.north)) - room) * SCALE,
      min: -(Math.max(...Arr.map(marks, (mark) => mark.north)) + room) * SCALE,
    },
  };

  return (
    <group>
      <CameraBounds bounds={bounds}>
        <group
          position={[
            (-Math.sin(turn) * AIRLINER_LENGTH) / 2,
            0,
            (Math.cos(turn) * AIRLINER_LENGTH) / 2,
          ]}
          rotation={[0, Math.PI / 2 - turn, 0]}
        >
          <Airliner />
        </group>
        <GuideLine
          color={getColor("WHITE")}
          dashed
          dashSize={7}
          gapSize={5}
          lineWidth={2.5}
          opacity={0.8}
          points={track}
        />
        <VelocityArrow
          color={PLOT_COLORS.teal}
          from={placed(nose)}
          thick={THICK}
          to={placed(air)}
        />
        <VelocityArrow
          color={PLOT_COLORS.amber}
          from={placed(air)}
          thick={THICK}
          to={placed(sum)}
        />
        <VelocityArrow
          color={PLOT_COLORS.violet}
          from={[0, THICK, 0]}
          thick={THICK * 1.15}
          to={[sum.east * SCALE, THICK, -sum.north * SCALE]}
        />
        <VectorLabel
          color={PLOT_COLORS.teal}
          position={placed(labels.air)}
          size={LETTERS}
        >
          <InlineMath math={quantity(flight.airspeed, "\\text{ km/h}", 0)} />
        </VectorLabel>
        {flight.wind > 0 && (
          <VectorLabel
            color={PLOT_COLORS.amber}
            position={placed(labels.wind)}
            size={LETTERS}
          >
            <InlineMath math={quantity(flight.wind, "\\text{ km/h}", 0)} />
          </VectorLabel>
        )}
        <VectorLabel
          color={PLOT_COLORS.violet}
          position={placed(labels.ground)}
          size={LETTERS}
        >
          <InlineMath math={quantity(ground.speed, "\\text{ km/h}", 0)} />
        </VectorLabel>
      </CameraBounds>
      <Farmland
        east={ground.east / 3.6}
        level={-ALTITUDE}
        north={ground.north / 3.6}
      />
    </group>
  );
}
