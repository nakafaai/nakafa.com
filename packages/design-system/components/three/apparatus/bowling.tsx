import {
  BOWLING_RADIUS,
  boreOutline,
  capOutline,
  gripHoles,
  keepsFace,
} from "@repo/design-system/components/three/apparatus/grip";
import {
  grainOf,
  stepFor,
} from "@repo/design-system/components/three/form/detail";
import { Turn } from "@repo/design-system/components/three/form/part";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { Quaternion, SphereGeometry, Vector3 } from "three";

/** The holes of the grip: its middle turned a little to the right of the reader and tilted up. */
const HOLES = gripHoles(0.42, 0.28);

/** The way a turned cap stands before it is turned onto its hole's axis. */
const UP = new Vector3(0, 1, 0);

/** The polished reactive resin of the shell, under a clear coat. */
function Resin() {
  return (
    <SurfaceMaterial
      bump={0.12}
      coat={1}
      color={INSTRUMENT_COLORS.bowlingResin}
      repeat={[3, 2]}
      roughness={0.3}
      surface="resin"
    />
  );
}

/**
 * The shell of the ball: a sphere of the stage's grain with a round window
 * left open round each hole.
 */
function useShell() {
  const { reach, tier } = useStage();
  const step = stepFor(grainOf(tier, reach), BOWLING_RADIUS);
  const geometry = useMemo(() => {
    const sphere = new SphereGeometry(
      BOWLING_RADIUS,
      Math.ceil((Math.PI * 2) / step),
      Math.ceil(Math.PI / step)
    );
    const index = sphere.getIndex();
    const place = sphere.getAttribute("position");
    if (index === null) {
      return sphere;
    }
    const kept = Arr.filter(
      Arr.makeBy(index.count / 3, (face) => face),
      (face) => {
        const corners = Arr.makeBy(3, (corner) =>
          index.getX(face * 3 + corner)
        );
        const middle = Arr.reduce(
          corners,
          { x: 0, y: 0, z: 0 },
          (sum, vertex) => ({
            x: sum.x + place.getX(vertex),
            y: sum.y + place.getY(vertex),
            z: sum.z + place.getZ(vertex),
          })
        );
        return keepsFace([middle.x, middle.y, middle.z], HOLES);
      }
    );
    sphere.setIndex(
      Arr.flatMap(kept, (face) =>
        Arr.makeBy(3, (corner) => index.getX(face * 3 + corner))
      )
    );
    return sphere;
  }, [step]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return geometry;
}

/**
 * A ten-pin bowling ball, 8.5 inches across, drilled for a conventional
 * grip: a polished reactive resin shell under a clear coat, a thumb hole and
 * two finger holes with rounded lips and matte bores. The holes face the
 * reader, a little to the right and up.
 *
 * It is drawn in scene units, where a millimetre is 0.01, resting on the
 * origin with its middle straight above it.
 */
export function BowlingBall() {
  const shell = useShell();
  const turns = useMemo(
    () =>
      Arr.map(HOLES, (hole) => ({
        bore: boreOutline(hole),
        cap: capOutline(hole),
        name: hole.name,
        turn: new Quaternion().setFromUnitVectors(
          UP,
          new Vector3(hole.axis[0], hole.axis[1], hole.axis[2])
        ),
      })),
    []
  );

  return (
    <group position={[0, BOWLING_RADIUS, 0]}>
      <mesh castShadow geometry={shell} receiveShadow>
        <Resin />
      </mesh>
      {Arr.map(turns, (hole) => (
        <group key={hole.name} quaternion={hole.turn}>
          <mesh castShadow receiveShadow>
            <Turn profile={hole.cap} />
            <Resin />
          </mesh>
          <mesh receiveShadow>
            <Turn profile={hole.bore} />
            <SurfaceMaterial
              bump={0.3}
              color={INSTRUMENT_COLORS.gripPad}
              repeat={[2, 2]}
              roughness={0.85}
              surface="resin"
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
