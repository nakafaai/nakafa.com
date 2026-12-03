import {
  bodyDetail,
  faces,
} from "@repo/design-system/components/three/organism/budget";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BIOLOGY_COLORS } from "@repo/design-system/lib/material/biology";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { LatheGeometry, Vector2 } from "three";

/**
 * A machined part turned on a lathe from a profile of rings, each a radius
 * and height in metres about the vertical axis, scaled to the stage's tier.
 */
export function Turned({
  rings,
}: {
  readonly rings: readonly (readonly [number, number])[];
}) {
  const { tier } = useStage();
  const around = faces(72, bodyDetail(tier));
  const geometry = useMemo(
    () =>
      new LatheGeometry(
        Arr.map(rings, ([radius, height]) => new Vector2(radius, height)),
        around
      ),
    [around, rings]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive attach="geometry" object={geometry} />;
}

/**
 * Pale grey stove enamel on cast microscope parts, with the faint orange
 * peel of a sprayed and baked finish.
 */
export function Enamel({
  repeat,
}: {
  readonly repeat: readonly [number, number];
}) {
  return (
    <SurfaceMaterial
      bump={0.55}
      coat={0.4}
      color={BIOLOGY_COLORS.microscopeCast}
      repeat={repeat}
      roughness={0.5}
      surface="paint"
    />
  );
}

/** Bright chromed steel and brass for objectives, nosepiece, clips and screws. */
export function Chrome({
  repeat = [3, 1],
}: {
  readonly repeat?: readonly [number, number];
}) {
  return (
    <SurfaceMaterial
      bump={0.3}
      color={BIOLOGY_COLORS.microscopeChrome}
      metalness={1}
      repeat={repeat}
      roughness={0.16}
      surface="brushed"
    />
  );
}

/** Black anodised and cast metal for the stage, tubes, collar and knobs. */
export function Blackened({
  repeat = [4, 4],
}: {
  readonly repeat?: readonly [number, number];
}) {
  return (
    <SurfaceMaterial
      bump={0.35}
      color={BIOLOGY_COLORS.microscopeBlack}
      metalness={0.4}
      repeat={repeat}
      roughness={0.5}
      surface="cast"
    />
  );
}

/** Diamond-knurled thumb grip around a knob or collar in bright or blackened metal. */
export function Grip({
  along,
  around,
  bright = false,
}: {
  readonly along: number;
  readonly around: number;
  readonly bright?: boolean;
}) {
  return (
    <SurfaceMaterial
      bump={1}
      color={
        bright
          ? BIOLOGY_COLORS.microscopeChrome
          : BIOLOGY_COLORS.microscopeBlack
      }
      metalness={bright ? 1 : 0.5}
      repeat={[around, along]}
      roughness={bright ? 0.24 : 0.46}
      surface="knurl"
    />
  );
}

/** Matte black rubber for feet, eyecup, strain relief and mains flex. */
export function Rubber() {
  return (
    <SurfaceMaterial
      bump={0.5}
      color={BIOLOGY_COLORS.microscopeRubber}
      repeat={[4, 2]}
      roughness={0.86}
      surface="rubber"
    />
  );
}
