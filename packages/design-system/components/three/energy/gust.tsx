import { useFrame } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import {
  driftAt,
  driftShown,
} from "@repo/design-system/components/three/energy/drift";
import { wispPixels } from "@repo/design-system/components/three/energy/wisp";
import { chanceAt } from "@repo/design-system/components/three/field/noise";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { useEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { DataTexture, LinearFilter, Object3D } from "three";

/** How many wisps ride the wind over the square. */
const WISPS = 70;

/** How many pixels a wisp's picture has across and along. */
const WISP = [16, 64] as const;

/** The width of a wisp, and its length in calm air and for each metre per second of wind, in metres. */
const WIDTH = 0.5;
const LENGTH = 3;
const STRETCH = 0.45;

/** Over what share of the square's half side a wisp thins out before an edge. */
const FADE = 0.25;

/** How far above and below its height a wisp may ride, in metres. */
const LAYER = 0.8;

/** Wisps slower than this, in metres per second, are calm air and not drawn. */
const CALM = 0.5;

/** The object every wisp is placed through, reused so a frame allocates nothing. */
const PLACER = new Object3D();
PLACER.rotation.order = "YXZ";

/**
 * A steady wind made visible over open ground or water, seen from above: soft
 * wisps of spray with no edge, lying along the wind and carried at its true
 * speed across a square of air, where each one that leaves comes back in on
 * the far side as the next of an endless stream. The stronger the wind, the
 * longer each wisp is drawn out. Calm air shows none. East is +x and north
 * is -z.
 *
 * @param east - The wind's part toward the east, in metres per second
 * @param north - The wind's part toward the north, in metres per second
 * @param half - Half the side of the square the wisps fill, in metres
 * @param height - How high over the surface the wisps ride, in metres
 */
export function Gust({
  east,
  half,
  height,
  north,
}: {
  readonly east: number;
  readonly half: number;
  readonly height: number;
  readonly north: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const travel = useRef({ east: 0, north: 0 });
  const playing = useVisualScene((card) => card.playing, false);
  const smoke = useMemo(() => {
    const picture = new DataTexture(wispPixels(...WISP), ...WISP);
    picture.magFilter = LinearFilter;
    picture.minFilter = LinearFilter;
    picture.needsUpdate = true;
    return picture;
  }, []);
  useEffect(() => () => smoke.dispose(), [smoke]);

  useFrame((_, delta) => {
    const wisps = mesh.current;
    if (!wisps) {
      return;
    }
    const step = playing ? simulationStep(delta) : 0;
    travel.current.east += east * step;
    travel.current.north += north * step;
    const speed = Math.hypot(east, north);
    const length = speed < CALM ? 0 : LENGTH + STRETCH * speed;
    const yaw = Math.atan2(-east, north);
    for (let wisp = 0; wisp < WISPS; wisp += 1) {
      const x = driftAt(
        (chanceAt(wisp, 1, 29) * 2 - 1) * half,
        travel.current.east,
        half
      );
      const z = driftAt(
        (chanceAt(wisp, 2, 31) * 2 - 1) * half,
        -travel.current.north,
        half
      );
      const shown = driftShown(x, z, half, half * FADE);
      PLACER.position.set(
        x,
        height + (chanceAt(wisp, 3, 37) * 2 - 1) * LAYER,
        z
      );
      PLACER.rotation.set(-Math.PI / 2, yaw, 0);
      PLACER.scale.set(shown * WIDTH, shown * length, 1);
      PLACER.updateMatrix();
      wisps.setMatrixAt(wisp, PLACER.matrix);
    }
    wisps.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      args={[undefined, undefined, WISPS]}
      frustumCulled={false}
      ref={mesh}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        color={getColor("WHITE")}
        depthWrite={false}
        map={smoke}
        opacity={0.42}
        transparent
      />
    </instancedMesh>
  );
}
