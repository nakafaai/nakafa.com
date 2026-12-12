import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  blockMesh,
  roofMesh,
  wallMesh,
} from "@repo/design-system/components/three/stage/house";
import { geometryOf } from "@repo/design-system/components/three/stage/town";
import { STREET_COLORS } from "@repo/design-system/lib/material/street";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useEffect, useMemo } from "react";
import type { BufferGeometry } from "three";

/** A place or a size in metres. */
type Triple = readonly [number, number, number];

/** The colours of the street's landmarks, as a camera sees them in daylight. */
const COLORS = {
  awning: STREET_COLORS.awning,
  base: STREET_COLORS.footing,
  door: STREET_COLORS.door,
  frame: STREET_COLORS.windowFrame,
  glass: STREET_COLORS.windowGlass,
  house: STREET_COLORS.houseWall,
  roof: STREET_COLORS.tileTerracotta,
  shop: STREET_COLORS.shopWall,
  sign: STREET_COLORS.sign,
  trim: STREET_COLORS.shopTrim,
} as const;

/** The shared geometry of one shape from the house kit, freed when its landmark goes away. */
function useShape(build: () => ReturnType<typeof blockMesh>) {
  const geometry = useMemo(() => geometryOf(build()), [build]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** One part of a landmark: a shape of the house kit placed and scaled to size. */
function Part({
  children,
  shape,
  place,
  size,
  tilt = 0,
}: {
  readonly children: ReactNode;
  readonly place: Triple;
  readonly shape: BufferGeometry;
  readonly size: Triple;
  readonly tilt?: number;
}) {
  return (
    <mesh
      castShadow
      geometry={shape}
      position={place}
      receiveShadow
      rotation={[tilt, 0, 0]}
      scale={size}
    >
      {children}
    </mesh>
  );
}

/** A window or a glazed door: a painted frame with the dark pane set into it. */
function Pane({
  block,
  place,
  size,
}: {
  readonly block: BufferGeometry;
  readonly place: Triple;
  readonly size: readonly [number, number];
}) {
  return (
    <>
      <Part
        place={[place[0], place[1] - 0.06, place[2]]}
        shape={block}
        size={[size[0] + 0.12, size[1] + 0.12, 0.06]}
      >
        <Matter color={COLORS.frame} of="paint" />
      </Part>
      <Part place={place} shape={block} size={[size[0], size[1], 0.1]}>
        <Matter color={COLORS.glass} of="lacquer" />
      </Part>
    </>
  );
}

/**
 * A corner shop at real size, in metres, its shopfront on z = 0 looking
 * toward +z and centred on x = 0: plastered walls under a flat roof with a
 * coping, a wide display window and a glazed door, a striped cloth awning
 * over them and a plain sign board above.
 */
export function Shop() {
  const block = useShape(blockMesh);
  return (
    <group>
      <Part place={[0, 0, -3.5]} shape={block} size={[9, 4.2, 7]}>
        <Matter color={COLORS.shop} of="paint" />
      </Part>
      <Part place={[0, 4.2, -3.5]} shape={block} size={[9.2, 0.22, 7.2]}>
        <Matter color={COLORS.trim} of="paint" />
      </Part>
      <Pane block={block} place={[-1.3, 0.55, 0]} size={[4.8, 2.2]} />
      <Pane block={block} place={[2.75, 0.06, 0]} size={[1.3, 2.4]} />
      <Part
        place={[0, 2.95, 0.05]}
        shape={block}
        size={[9.1, 0.05, 1.7]}
        tilt={0.32}
      >
        <Matter color={COLORS.awning} of="cloth" />
      </Part>
      <Part place={[0, 3.35, 0.02]} shape={block} size={[6, 0.62, 0.1]}>
        <Matter color={COLORS.sign} of="enamel" />
      </Part>
    </group>
  );
}

/**
 * A family house at real size, in metres, its front on z = 0 looking toward
 * +z and centred on x = 0: plastered walls under a clay tile roof with the
 * ridge along x, a timber door and two windows.
 */
export function Home() {
  const block = useShape(blockMesh);
  const walls = useShape(wallMesh);
  const roof = useShape(roofMesh);
  return (
    <group>
      <Part place={[0, 0, -3.5]} shape={walls} size={[8, 3, 7]}>
        <Matter color={COLORS.house} of="paint" />
      </Part>
      <Part place={[0, 0, -3.5]} shape={roof} size={[8, 3, 7]}>
        <Matter color={COLORS.roof} of="ceramic" />
      </Part>
      <Part place={[1.7, 0, 0.03]} shape={block} size={[1, 2.1, 0.08]}>
        <Matter color={COLORS.door} of="oak" />
      </Part>
      <Pane block={block} place={[-1.9, 1, 0]} size={[1.5, 1.2]} />
      <Pane block={block} place={[-0.1, 1, 0]} size={[0.9, 1.2]} />
    </group>
  );
}

/** The flagpole's concrete footing, its tapered mast and the ball on top, as outlines turned about the mast. */
const FOOTING = [
  [0, 0],
  [0.55, 0],
  [0.5, 0.3],
  [0, 0.3],
] as const;
const MAST = [
  [0, 0.3],
  [0.065, 0.3],
  [0.035, 8],
  [0, 8],
] as const;
const FINIAL = Arr.makeBy(13, (index) => {
  const angle = -Math.PI / 2 + (index / 12) * Math.PI;
  return [0.07 * Math.cos(angle), 8.07 + 0.07 * Math.sin(angle)] as const;
});

/** The flag's free edge waving gently away from the mast, along +x. */
const FLAG = [
  [0.04, 7.35, 0],
  [0.6, 7.33, 0.07],
  [1.2, 7.3, -0.05],
  [1.8, 7.26, 0.06],
] as const;

/**
 * A flagpole at real size, in metres, standing on y = 0 at the origin: a
 * concrete footing, an 8 m aluminium mast that tapers to a ball, and a
 * cloth flag in `color` flying from its top along +x.
 *
 * @param color - The flag's cloth
 */
export function Flagpole({ color }: { readonly color: string }) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={FOOTING} />
        <Matter color={COLORS.base} of="paint" />
      </mesh>
      <mesh castShadow>
        <Turn profile={MAST} />
        <Matter finish="brushed" of="aluminium" />
      </mesh>
      <mesh castShadow>
        <Turn profile={FINIAL} />
        <Matter finish="polished" of="brass" />
      </mesh>
      <mesh castShadow>
        <Sweep flat={[0.02, [0, 0, 1]]} path={FLAG} radius={0.6} />
        <Matter color={color} of="cloth" />
      </mesh>
    </group>
  );
}
