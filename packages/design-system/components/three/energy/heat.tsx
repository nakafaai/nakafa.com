import { useFrame, useThree } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { wispPixels } from "@repo/design-system/components/three/energy/wisp";
import { chanceAt } from "@repo/design-system/components/three/field/noise";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { DataTexture, DoubleSide, LinearFilter, Object3D } from "three";

/** How many wisps of warm air rise at once at full strength. */
const WISPS = 36;

/** How many pixels a wisp's picture has across and along. */
const WISP = [16, 64] as const;

/** Where each wisp starts across the source, and how far up its rise it starts. */
const ACROSS = Float32Array.from({ length: WISPS }, (_, wisp) =>
  chanceAt(wisp, 4, 19)
);
const DOWN = Float32Array.from({ length: WISPS }, (_, wisp) =>
  chanceAt(wisp, 5, 23)
);
const START = Float32Array.from({ length: WISPS }, (_, wisp) =>
  chanceAt(wisp, 6, 29)
);

/** The object every wisp is placed through, reused so a frame allocates nothing. */
const PLACER = new Object3D();

/**
 * Heat leaving a warm surface into the air, shown as the soft rising wisps a
 * thermal camera would colour: they start on the surface, drift up and
 * sway as warm air does, widen and fade as they mix. The stronger the heat,
 * the more wisps rise and the denser they are. Stands in the frame of the
 * surface: a rectangle `size` wide on x and deep on z, its depth tipped
 * `tilt` radians about x as the surface is, the wisps rising straight up.
 *
 * @param size - The warm surface's width and depth, in scene units
 * @param color - The colour the heat is marked in
 * @param amount - How strong the heat is, from 0 to 1
 * @param rise - How high the wisps rise before they fade, in scene units
 * @param tilt - How far the surface is tipped about x, in radians
 */
export function Heat({
  amount,
  color,
  rise,
  size,
  tilt = 0,
}: {
  readonly amount: number;
  readonly color: string;
  readonly rise: number;
  readonly size: readonly [number, number];
  readonly tilt?: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const time = useRef(0);
  const playing = useVisualScene((card) => card.playing, false);
  const invalidate = useThree((state) => state.invalidate);
  const shown = Math.max(
    1,
    Math.round(WISPS * Math.min(Math.max(amount, 0), 1))
  );
  const picture = useMemo(() => {
    const built = new DataTexture(wispPixels(...WISP), ...WISP);
    built.magFilter = LinearFilter;
    built.minFilter = LinearFilter;
    built.needsUpdate = true;
    return built;
  }, []);
  useEffect(() => () => picture.dispose(), [picture]);

  const place = (instanced: InstancedMesh) => {
    for (let wisp = 0; wisp < WISPS; wisp += 1) {
      const along =
        (START[wisp] + time.current * (0.16 + 0.1 * DOWN[wisp])) % 1;
      const sway = Math.sin(time.current * 1.3 + wisp * 2.1) * 0.12 * along;
      const down = (DOWN[wisp] - 0.5) * size[1];
      PLACER.position.set(
        (ACROSS[wisp] - 0.5) * size[0] + sway * size[0] * 0.3,
        along * rise - down * Math.sin(tilt) + rise * 0.08,
        down * Math.cos(tilt)
      );
      const grow = wisp < shown ? Math.sin(Math.PI * along) : 0;
      PLACER.scale.set(grow * (0.6 + along), grow * (0.8 + along * 0.6), 1);
      PLACER.rotation.set(0, wisp * 0.7, 0);
      PLACER.updateMatrix();
      instanced.setMatrixAt(wisp, PLACER.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    if (mesh.current) {
      place(mesh.current);
      invalidate();
    }
  });
  useVisualStop(() => {
    time.current = 0;
    invalidate();
  });
  useFrame((_, delta) => {
    if (!(playing && mesh.current)) {
      return;
    }
    time.current += simulationStep(delta);
    place(mesh.current);
  });

  return (
    <instancedMesh
      args={[undefined, undefined, WISPS]}
      frustumCulled={false}
      ref={mesh}
      renderOrder={6}
    >
      <planeGeometry args={[rise * 0.3, rise * 0.5]} />
      <meshBasicMaterial
        color={color}
        depthWrite={false}
        map={picture}
        opacity={0.1 + 0.2 * amount}
        side={DoubleSide}
        toneMapped={false}
        transparent
      />
    </instancedMesh>
  );
}
