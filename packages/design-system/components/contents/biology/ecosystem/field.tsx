import { useFrame } from "@react-three/fiber";
import { owlForms } from "@repo/design-system/components/contents/biology/ecosystem/owl";
import type { Herd as Population } from "@repo/design-system/components/contents/biology/ecosystem/population";
import { ratForms } from "@repo/design-system/components/contents/biology/ecosystem/rat";
import {
  BUND,
  BUNDS,
  groundAt,
  OWL_BANK,
  owlHeading,
  owlX,
  owlY,
  owlZ,
  PADDY,
  ratHeading,
  ratX,
  ratZ,
  riceLeaves,
} from "@repo/design-system/components/contents/biology/ecosystem/roam";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import type { Blade } from "@repo/design-system/components/three/flora/blade";
import { Foliage } from "@repo/design-system/components/three/flora/foliage";
import {
  growSward,
  LEAF_STRIDE,
} from "@repo/design-system/components/three/flora/habit";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Body } from "@repo/design-system/components/three/organism/body";
import { Herd } from "@repo/design-system/components/three/organism/herd";
import { loftBody } from "@repo/design-system/components/three/organism/loft";
import { Skin } from "@repo/design-system/components/three/organism/skin";
import {
  Band,
  useBand,
  useWay,
} from "@repo/design-system/components/three/stage/pavement";
import { PADDY_COLORS } from "@repo/design-system/lib/material/paddy";
import { Array as Arr } from "effect";
import type { RefObject } from "react";
import { useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { Color, Object3D } from "three";

/** At most this many animals are drawn, so a plague of rats stays readable. */
const DRAWN = { predators: 60, prey: 320 } as const;

/** One leaf of young rice: long, narrow and keeled, arching over at its tip. */
const RICE: Blade = {
  arch: 0.45,
  columns: 2,
  fold: 0.5,
  length: 1,
  outline: "linear",
  relief: 0,
  rows: 8,
  teeth: 0,
  veins: 1,
  wave: 0,
  width: 0.045,
};

/** Grass on a bund: short, fine and arching. */
const GRASS: Blade = { ...RICE, arch: 0.35, width: 0.07 };

/** A field with no animals in it, for a moment the history does not hold. */
const FALLOW: Population = { predators: 0, prey: 0 };

const BUND_TOP = new Color(PADDY_COLORS.bundGrass);
const BUND_SIDE = new Color(PADDY_COLORS.bund);

/**
 * An earthen bund 40 cm across at its foot and 16 cm high, running 80 m
 * along z through the paddies: packed soil, greener on its crest where
 * grass takes hold.
 */
function bundShape(detail: number) {
  return [
    loftBody({
      along: Math.max(32, Math.round(96 * detail)),
      around: Math.max(16, Math.round(32 * detail)),
      belly: 1,
      lump: 0.03,
      paint: (_along, around, color) => {
        const crest = Math.max(0, Math.cos(around * 2 * Math.PI));
        color.copy(BUND_SIDE).lerp(BUND_TOP, crest ** 4 * 0.45);
      },
      relief: () => 0,
      seed: 41,
      square: BUND.square,
      stations: Arr.map(Arr.range(0, 16), (step) => ({
        centre: [0, 0, -40 + step * 5] as const,
        tall: step === 0 || step === 16 ? 0 : BUND.high,
        wide: step === 0 || step === 16 ? 0 : BUND.half,
      })),
      up: [0, 1, 0],
    }),
  ];
}

/**
 * The bunds round the field and through the paddies beyond it: lines along
 * z at each `x` (the field's own two between its plots are `BUNDS`), and
 * lines along x at each `z`.
 */
const ALONG = [-10.6, -7.6, -4.6, 4.6, 7.6, 10.6] as const;
const ACROSS = [-10.2, -3.4, 3.4, 10.2] as const;

/**
 * The neighbours' paddies all round the field, flooded for planting: four
 * strips that reach from the field's outer bunds out past the view, each
 * as its middle line and how far it reaches to either side.
 */
const FLOODS = [
  {
    line: [
      [-22.3, -40],
      [-22.3, 40],
    ],
    reach: 17.5,
  },
  {
    line: [
      [22.3, -40],
      [22.3, 40],
    ],
    reach: 17.5,
  },
  {
    line: [
      [-4.8, -21.25],
      [4.8, -21.25],
    ],
    reach: 17.75,
  },
  {
    line: [
      [-4.8, 21.25],
      [4.8, 21.25],
    ],
    reach: 17.75,
  },
] as const;

/** One flooded strip beside the field: olive floodwater over the mud. */
function Flood({ flood }: { readonly flood: (typeof FLOODS)[number] }) {
  const geometry = useBand(
    useWay(flood.line, false),
    false,
    -flood.reach,
    flood.reach
  );
  return (
    <Band geometry={geometry} layer={8}>
      <Matter color={PADDY_COLORS.water} of="liquid" />
    </Band>
  );
}

/** Places every shown animal of a herd for this moment, and hides the rest. */
function placeHerd(
  herd: InstancedMesh | null,
  shown: number,
  place: Object3D,
  pose: (index: number) => void
) {
  if (herd === null) {
    return;
  }
  for (let index = 0; index < shown; index += 1) {
    pose(index);
    place.updateMatrix();
    herd.setMatrixAt(index, place.matrix);
  }
  herd.count = shown;
  herd.instanceMatrix.needsUpdate = true;
}

/**
 * A rice field seen from a drone on a morning in the dry season: three
 * drained plots of young rice in rows, earthen bunds with grass between
 * them, the rats that eat its grain and the barn owls that glide over it
 * hunting them. At the moment `clock` reads, in years, the field shows the
 * populations `history` holds for it, sampled every `every` years, as rats
 * scurrying between the rows and owls circling above.
 */
export function RiceField({
  clock,
  every,
  history,
}: {
  readonly clock: RefObject<number>;
  readonly every: number;
  readonly history: readonly Population[];
}) {
  const rice = useMemo(riceLeaves, []);
  // Grass on the field's own bunds, rooted in their flanks and crests.
  const grass = useMemo(
    () =>
      Arr.flatMap(BUNDS, (x, bund) =>
        Arr.flatMap(Arr.range(0, 14), (step) =>
          Arr.flatMap(
            Arr.chunksOf(
              growSward({
                blade: 0.12,
                count: 24,
                radius: 0.16,
                seed: bund * 100 + step,
              }),
              LEAF_STRIDE
            ),
            ([across = 0, up = 0, along = 0, ...rest]) => [
              across + x,
              up + groundAt(across + x) - 0.01,
              along - 3.5 + step * 0.5,
              ...rest,
            ]
          )
        )
      ),
    []
  );
  const rats = useRef<InstancedMesh>(null);
  const owls = useRef<InstancedMesh>(null);
  const place = useRef(new Object3D());

  useFrame(() => {
    const year = clock.current;
    const one = place.current;
    const { predators, prey } =
      history[Math.min(history.length - 1, Math.round(year / every))] ?? FALLOW;
    one.rotation.order = "YXZ";
    placeHerd(
      rats.current,
      Math.min(DRAWN.prey, Math.round(prey)),
      one,
      (rat) => {
        const x = ratX(rat, year);
        one.position.set(x, groundAt(x), ratZ(rat, year));
        one.rotation.set(0, ratHeading(rat, year), 0);
      }
    );
    placeHerd(
      owls.current,
      Math.min(DRAWN.predators, Math.round(predators)),
      one,
      (owl) => {
        one.position.set(owlX(owl, year), owlY(owl), owlZ(owl, year));
        one.rotation.set(OWL_BANK, owlHeading(owl, year), 0);
      }
    );
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0, 8.6, 4.4]}
        cameraTarget={[0, 0.1, 0.2]}
        fov={36}
        framing="content"
        maxDistance={20}
        minDistance={3}
      />
      <CameraBounds
        bounds={{
          x: {
            max: (PADDY.plot * PADDY.plots) / 2,
            min: -(PADDY.plot * PADDY.plots) / 2,
          },
          y: { max: 0.4, min: 0 },
          z: { max: PADDY.deep / 2, min: -PADDY.deep / 2 },
        }}
      >
        <group />
      </CameraBounds>
      <CameraBounds exclude>
        <Foliage
          blade={RICE}
          deep={PADDY_COLORS.riceLeafDeep}
          leaves={rice}
          sun={PADDY_COLORS.riceLeaf}
          sway={0.06}
        />
        <Foliage
          blade={GRASS}
          deep={PADDY_COLORS.riceLeafDeep}
          leaves={grass}
          sun={PADDY_COLORS.bundGrass}
          sway={0.04}
        />
        {Arr.map([...BUNDS, ...ALONG], (x) => (
          <group key={`x${x}`} position={[x, 0, 0]}>
            <Body shape={bundShape}>
              <Skin bump={0.9} repeat={[80, 2]} roughness={1} surface="soil" />
            </Body>
          </group>
        ))}
        {Arr.map(ACROSS, (z) => (
          <group
            key={`z${z}`}
            position={[0, 0, z]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <Body shape={bundShape}>
              <Skin bump={0.9} repeat={[80, 2]} roughness={1} surface="soil" />
            </Body>
          </group>
        ))}
        {Arr.map(FLOODS, (flood) => (
          <Flood
            flood={flood}
            key={`${flood.line[0][0]}-${flood.line[0][1]}`}
          />
        ))}
        <Herd count={DRAWN.prey} mesh={rats} shape={ratForms}>
          <Skin bump={0.65} repeat={[6, 4]} roughness={1} surface="fur" />
        </Herd>
        <Herd count={DRAWN.predators} mesh={owls} shape={owlForms}>
          <Skin bump={0.5} repeat={[8, 6]} roughness={0.95} surface="fur" />
        </Herd>
      </CameraBounds>
    </group>
  );
}
