import type { Surface } from "@repo/design-system/components/three/surface/detail";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { LatheGeometry, Quaternion, Vector2, Vector3 } from "three";

/** A point of a body, in metres. */
type Place = readonly [number, number, number];

/** Half-widths at heights, in metres, that a part of a body is turned from. */
export type Outline = readonly (readonly [number, number])[];

const UP = new Vector3(0, 1, 0);

/** A limb's outline along its length: rounded at both ends, fullest a third along. */
const LIMB: Outline = [
  [0, 0],
  [0.55, 0.012],
  [0.86, 0.045],
  [1, 0.12],
  [1.05, 0.32],
  [1, 0.62],
  [1, 0.88],
  [0.86, 0.955],
  [0.5, 0.99],
  [0, 1],
];

/** One length of a body from one joint to the next, and what it is dressed in. */
export interface LimbProps {
  readonly color: string;
  readonly from: Place;
  readonly key: string;
  readonly surface: Surface;
  /** The radius at `from`, in metres. */
  readonly thick: number;
  /** The radius at `to`, in metres. */
  readonly thin: number;
  readonly to: Place;
}

/** One turned part of a body: its outline, where it stands and how it is flattened. */
interface TurnedProps {
  readonly color: string;
  readonly outline: Outline;
  readonly position: Place;
  readonly scale: Place;
  readonly surface: Surface;
}

/**
 * A solid of revolution from an outline of half-widths at heights, such as a
 * trunk or a head, flattened by `scale` and dressed in `surface`.
 */
function Turned({ color, outline, position, scale, surface }: TurnedProps) {
  const geometry = useMemo(
    () =>
      new LatheGeometry(
        Arr.map(outline, ([radius, height]) => new Vector2(radius, height)),
        28
      ),
    [outline]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh castShadow geometry={geometry} position={position} scale={scale}>
      <SurfaceMaterial
        color={color}
        repeat={[4, 2]}
        roughness={0.85}
        surface={surface}
      />
    </mesh>
  );
}

/** A tapered, round-ended length of the body from one joint to the next. */
function Limb({
  color,
  from,
  surface,
  thick,
  thin,
  to,
}: Omit<LimbProps, "key">) {
  const { geometry, turn } = useMemo(() => {
    const span = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const length = span.length();
    return {
      geometry: new LatheGeometry(
        Arr.map(
          LIMB,
          ([radius, along]) =>
            new Vector2(
              radius * (thick + (thin - thick) * along),
              along * length
            )
        ),
        16
      ),
      turn: new Quaternion().setFromUnitVectors(UP, span.normalize()),
    };
  }, [from, thick, thin, to]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh castShadow geometry={geometry} position={from} quaternion={turn}>
      <SurfaceMaterial
        color={color}
        repeat={[2, 3]}
        roughness={0.8}
        surface={surface}
      />
    </mesh>
  );
}

/** Every turned part and every limb of one body, drawn together. */
export function Figure({
  limbs,
  turned,
}: {
  readonly limbs: readonly LimbProps[];
  readonly turned: readonly (TurnedProps & { readonly key: string })[];
}) {
  return (
    <group>
      {Arr.map(turned, (part) => (
        <Turned
          color={part.color}
          key={part.key}
          outline={part.outline}
          position={part.position}
          scale={part.scale}
          surface={part.surface}
        />
      ))}
      {Arr.map(limbs, (limb) => (
        <Limb
          color={limb.color}
          from={limb.from}
          key={limb.key}
          surface={limb.surface}
          thick={limb.thick}
          thin={limb.thin}
          to={limb.to}
        />
      ))}
    </group>
  );
}
