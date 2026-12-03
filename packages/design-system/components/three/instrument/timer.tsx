import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  TIMER_PLACES,
  timerFigure,
} from "@repo/design-system/components/three/instrument/counter";
import { Numeral } from "@repo/design-system/components/three/instrument/ink";
import {
  SEGMENTS,
  segmentBars,
  segmentLit,
} from "@repo/design-system/components/three/instrument/segments";
import { GlassMaterial } from "@repo/design-system/components/three/physical";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Mesh } from "three";
import { BoxGeometry, Color, MeshStandardMaterial } from "three";

/** Preallocated LED colours so `useFrame` updates without parsing strings. */
const LED_ON = new Color(INSTRUMENT_COLORS.statusLed);
const LED_OFF = new Color(INSTRUMENT_COLORS.caseShell);

/** Overall enclosure dimensions in metres. */
const CASE = { deep: 0.1, height: 0.148, lean: 0.28, width: 0.29 } as const;

/** Recessed LCD window size and vertical centre on the angled face, in metres. */
const WINDOW = { height: 0.068, width: 0.214, y: 0.084 } as const;

/** Size of each seven-segment digit on the millisecond display, in metres. */
const DIGIT = { tall: 0.042, thick: 0.0058, wide: 0.024 } as const;

/** Horizontal centres of the four digits (`X.XXX`) on the display face. */
const DIGIT_X = [-0.066, -0.022, 0.014, 0.05] as const;

/** Four rubber feet resting flush on y = 0. */
const FEET = [
  [-0.12, -0.04],
  [0.12, -0.04],
  [-0.12, 0.048],
  [0.12, 0.048],
] as const;

/**
 * Tops of the two 4 mm banana binding posts on the timer's front-left plinth,
 * in metres relative to the timer's origin on the bench (Gate A outer, Gate B
 * inner) so signal leads arriving from the left never cross the display.
 */
export const TIMER_POSTS = [
  [-0.105, 0.036, 0.068],
  [-0.045, 0.036, 0.068],
] as const;

/** Precomputed seven-segment bar placements for all four digits. */
const BARS = Arr.flatMap(DIGIT_X, (centerX) =>
  Arr.map(segmentBars(DIGIT), (bar) => ({
    position: [centerX + bar.at[0], bar.at[1], 0] as const,
    scale: [bar.size[0], bar.size[1], 0.0005] as const,
  }))
);

/** One 4 mm insulated signal jack post on the timer's front plinth. */
function JackPost({
  color,
  position,
}: {
  readonly color: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, -0.014, 0]}>
        <cylinderGeometry args={[0.009, 0.01, 0.009, 24]} />
        <SurfaceMaterial
          coat={0.35}
          color={color}
          repeat={[2, 1]}
          roughness={0.48}
          surface="plastic"
        />
      </mesh>
      <mesh castShadow position={[0, -0.006, 0]}>
        <cylinderGeometry args={[0.0065, 0.0065, 0.008, 24]} />
        <SurfaceMaterial
          color={LABWARE_COLORS.nickel}
          metalness={1}
          repeat={[6, 1]}
          roughness={0.26}
          surface="knurl"
        />
      </mesh>
    </group>
  );
}

/**
 * A benchtop laboratory digital millisecond photogate timer standing on y = 0,
 * facing +z with an angled front panel: four live seven-segment digits showing
 * `X.XXX s`, an illuminated green counting status LED, and two 4 mm binding
 * posts (`TIMER_POSTS`) wired to Gate A and Gate B. Both the display segments
 * and the LED update imperatively in `useFrame` with zero React re-renders.
 *
 * @param running - Getter returning whether the timer is actively counting
 * @param seconds - Getter returning the current timer readout, in seconds
 */
export function BenchTimer({
  running,
  seconds,
}: {
  readonly running: () => boolean;
  readonly seconds: () => number;
}) {
  const lit = useRef<(Mesh | null)[]>([]);
  const ledMaterial = useRef<MeshStandardMaterial>(null);
  const barGeometry = useMemo(() => new BoxGeometry(1, 1, 1), []);
  const inkMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: INSTRUMENT_COLORS.lcdInk,
        roughness: 0.55,
      }),
    []
  );

  useEffect(
    () => () => {
      barGeometry.dispose();
      inkMaterial.dispose();
    },
    [barGeometry, inkMaterial]
  );

  const syncDisplay = () => {
    const value = seconds();
    for (let place = 0; place < TIMER_PLACES; place += 1) {
      const figure = timerFigure(value, place);
      for (let segment = 0; segment < SEGMENTS; segment += 1) {
        const mesh = lit.current[place * SEGMENTS + segment];
        if (mesh !== null && mesh !== undefined) {
          mesh.visible = segmentLit(figure, segment);
        }
      }
    }
    const led = ledMaterial.current;
    if (led !== null) {
      const active = running();
      led.color.copy(active ? LED_ON : LED_OFF);
      led.emissive.copy(LED_ON);
      led.emissiveIntensity = active ? 2.4 : 0.08;
    }
  };

  useLayoutEffect(syncDisplay, [running, seconds]);
  useFrame(syncDisplay);

  return (
    <group>
      {Arr.map(FEET, ([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, 0.003, z]}>
          <cylinderGeometry args={[0.009, 0.01, 0.006, 20]} />
          <SurfaceMaterial
            color={LABWARE_COLORS.rubber}
            roughness={0.9}
            surface="rubber"
          />
        </mesh>
      ))}
      <RoundedBox
        args={[CASE.width + 0.016, 0.022, CASE.deep + 0.056]}
        castShadow
        position={[0, 0.017, 0.012]}
        radius={0.005}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.35}
          color={INSTRUMENT_COLORS.caseShell}
          repeat={[3, 3]}
          roughness={0.52}
          surface="plastic"
        />
      </RoundedBox>
      <JackPost color={LABWARE_COLORS.leadRed} position={TIMER_POSTS[0]} />
      <JackPost color={LABWARE_COLORS.leadBlack} position={TIMER_POSTS[1]} />
      <group position={[0, 0.024, -0.006]} rotation={[-CASE.lean, 0, 0]}>
        <RoundedBox
          args={[CASE.width, CASE.height, CASE.deep]}
          castShadow
          position={[0, CASE.height / 2, 0]}
          radius={0.008}
          receiveShadow
          smoothness={4}
        >
          <SurfaceMaterial
            bump={0.35}
            color={INSTRUMENT_COLORS.caseShell}
            repeat={[3, 3]}
            roughness={0.5}
            surface="plastic"
          />
        </RoundedBox>
        <RoundedBox
          args={[WINDOW.width + 0.022, WINDOW.height + 0.02, 0.008]}
          position={[0, WINDOW.y, CASE.deep / 2 + 0.002]}
          radius={0.003}
          smoothness={3}
        >
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.gripPad}
            roughness={0.42}
            surface="plastic"
          />
        </RoundedBox>
        <group position={[0, WINDOW.y, CASE.deep / 2 + 0.0065]}>
          <mesh>
            <planeGeometry args={[WINDOW.width, WINDOW.height]} />
            <meshStandardMaterial
              color={INSTRUMENT_COLORS.lcd}
              roughness={0.48}
            />
          </mesh>
          <group position={[-0.006, 0, 0.0008]}>
            <Repeat placements={BARS} shadows={false}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color={INSTRUMENT_COLORS.lcdInk}
                opacity={0.08}
                transparent
              />
            </Repeat>
            <mesh position={[-0.044, -0.017, 0]}>
              <boxGeometry args={[0.006, 0.006, 0.0006]} />
              <meshStandardMaterial
                color={INSTRUMENT_COLORS.lcdInk}
                roughness={0.55}
              />
            </mesh>
            {Arr.map(BARS, (placed, index) => (
              <mesh
                geometry={barGeometry}
                key={`${placed.position[0]}:${placed.position[1]}`}
                material={inkMaterial}
                position={[placed.position[0], placed.position[1], 0.0003]}
                ref={(mesh) => {
                  lit.current[index] = mesh;
                }}
                scale={[placed.scale[0], placed.scale[1], placed.scale[2]]}
              />
            ))}
            <Numeral
              at={[0.084, -0.008, 0.0005]}
              height={0.024}
              ink={INSTRUMENT_COLORS.lcdInk}
              text="s"
            />
          </group>
          <mesh position={[0, 0, 0.002]}>
            <planeGeometry
              args={[WINDOW.width + 0.004, WINDOW.height + 0.004]}
            />
            <GlassMaterial color={INSTRUMENT_COLORS.crystal} opacity={0.08} />
          </mesh>
        </group>
        <mesh position={[0.118, WINDOW.y, CASE.deep / 2 + 0.005]}>
          <sphereGeometry args={[0.0075, 20, 14]} />
          <meshStandardMaterial
            color={INSTRUMENT_COLORS.statusLed}
            emissive={INSTRUMENT_COLORS.statusLed}
            emissiveIntensity={0.08}
            ref={ledMaterial}
            roughness={0.28}
            toneMapped={false}
          />
        </mesh>
        <Numeral
          at={[-0.04, 0.025, CASE.deep / 2 + 0.001]}
          height={0.012}
          ink={INSTRUMENT_COLORS.caseLegend}
          text="1/1000 s"
        />
        <Numeral
          at={[0.068, 0.025, CASE.deep / 2 + 0.001]}
          height={0.011}
          ink={INSTRUMENT_COLORS.caseLegend}
          text="A - B"
        />
      </group>
    </group>
  );
}
