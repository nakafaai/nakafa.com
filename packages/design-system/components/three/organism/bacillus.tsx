import { useFrame } from "@react-three/fiber";
import { Body } from "@repo/design-system/components/three/organism/body";
import { dorsal } from "@repo/design-system/components/three/organism/loft";
import {
  filamentForm,
  rodForm,
} from "@repo/design-system/components/three/organism/rod";
import { Skin } from "@repo/design-system/components/three/organism/skin";
import { Array as Arr, Schema } from "effect";
import type { RefObject } from "react";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { Color, Quaternion, Vector3 } from "three";

/** The cell's long axis: the filaments point back along -x. */
const BACK = new Vector3(-1, 0, 0);

/**
 * Where the filaments leave the cell, as a share of the way from its middle
 * to where its rear pole begins, and a turn round its axis. Escherichia coli
 * carries about five; while it runs they gather behind its rear pole.
 */
const ROOTS = [
  [-1, 0.05],
  [-0.9, 0.27],
  [-0.84, 0.5],
  [-0.95, 0.71],
  [-0.88, 0.9],
] as const;

/** How steeply the filaments of a running cell lean in toward their bundle. */
const GATHER = 0.09;

/**
 * What drives the flagella at one moment: `phase` is how far the motors have
 * turned the filaments, in radians, and `splay` how far the bundle has flown
 * apart, from 0 while the cell runs to 1 at the height of a tumble.
 */
const MotorSchema = Schema.Struct({
  phase: Schema.mutableKey(Schema.Finite),
  splay: Schema.mutableKey(Schema.Finite),
});
export type Motor = typeof MotorSchema.Type;

/**
 * A rod-shaped bacterium, a bacillus such as Escherichia coli, with its
 * flagella: a translucent cell `long` from pole to pole and `thick` across,
 * tinted `tint`, and five helical filaments that leave its side. While the
 * cell runs they wrap into one bundle behind it, turning together like a
 * propeller as `motor.phase` advances, and the body turns slowly the other
 * way; as `motor.splay` rises in a tumble the bundle flies apart. The filaments
 * are drawn `thick` enough to see, as stained flagella are under the
 * microscope.
 *
 * @param long - The cell from tip to tip, in scene units
 * @param thick - The cell across
 * @param tint - The colour of the cell
 * @param motor - The motors' turn and the bundle's splay, read on every frame
 * @param seed - Varies the envelope's small swells from one cell to the next
 */
export function Bacillus({
  long,
  motor,
  seed,
  thick,
  tint,
}: {
  readonly long: number;
  readonly motor: RefObject<Motor>;
  readonly seed: number;
  readonly thick: number;
  readonly tint: string;
}) {
  const body = useMemo(() => {
    const base = new Color(tint);
    const pale = base.clone().lerp(new Color(1, 1, 1), 0.35);
    return (detail: number) => [
      rodForm({
        detail,
        long,
        paint: (along, around, color) => {
          const pole = Math.abs(along - 0.5) * 2;
          color.copy(base).lerp(pale, 0.25 * dorsal(around) + 0.3 * pole ** 6);
        },
        seed,
        thick,
      }),
    ];
  }, [long, seed, thick, tint]);
  const filament = useMemo(() => {
    const base = new Color(tint).multiplyScalar(0.55);
    return (detail: number) => [
      filamentForm({
        coil: thick * 0.2,
        detail,
        long: long * 2.6,
        paint: (_along, _around, color) => {
          color.copy(base);
        },
        pitch: long * 0.85,
        thick: thick * 0.15,
      }),
    ];
  }, [long, thick, tint]);
  const cell = useRef<Group>(null);
  const roots = useRef<(Group | null)[]>([]);
  const spins = useRef<(Group | null)[]>([]);
  const turn = useRef({ direction: new Vector3(), facing: new Quaternion() });

  useFrame(() => {
    const { phase, splay } = motor.current;
    const { direction, facing } = turn.current;
    if (cell.current !== null) {
      cell.current.rotation.x = -phase * 0.08;
    }
    for (let index = 0; index < ROOTS.length; index += 1) {
      const root = roots.current[index];
      const spin = spins.current[index];
      const [, around] = ROOTS[index] ?? ROOTS[0];
      if (
        root === undefined ||
        root === null ||
        spin === undefined ||
        spin === null
      ) {
        continue;
      }
      const angle = around * 2 * Math.PI;
      const flare = splay * (0.6 + 0.3 * Math.sin(index * 2.1));
      const lean = flare * 1.3 - GATHER;
      direction
        .set(-1 + flare * 0.9, Math.cos(angle) * lean, Math.sin(angle) * lean)
        .normalize();
      root.quaternion.copy(facing.setFromUnitVectors(BACK, direction));
      spin.rotation.x = phase * (index % 2 === 0 || splay < 0.5 ? 1 : -1);
    }
  });

  return (
    <group>
      <group ref={cell}>
        <Body shape={body}>
          <Skin
            bump={0.35}
            flesh={tint}
            glow={0.55}
            repeat={[3, 2]}
            roughness={0.45}
            surface="cytoplasm"
            wet={0.7}
          />
        </Body>
      </group>
      {Arr.map(ROOTS, ([share, around], index) => {
        const angle = around * 2 * Math.PI;
        const radius = thick * 0.48;
        return (
          <group
            key={`${share}-${around}`}
            position={[
              share * (long / 2 - thick / 2),
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
            ]}
            ref={(node) => {
              roots.current[index] = node;
            }}
          >
            <group
              ref={(node) => {
                spins.current[index] = node;
              }}
            >
              <Body cast={false} shape={filament}>
                <Skin
                  bump={0.2}
                  repeat={[8, 1]}
                  roughness={0.6}
                  surface="cytoplasm"
                  wet={0.3}
                />
              </Body>
            </group>
          </group>
        );
      })}
    </group>
  );
}
