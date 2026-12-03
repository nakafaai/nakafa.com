import { MetalMaterial } from "@repo/design-system/components/three/physical";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { Array as Arr } from "effect";

const RAILS = [-0.35, 0.35] as const;
const STRANDS = [-0.21, -0.07, 0.07, 0.21] as const;
const TICKS = Arr.makeBy(25, (index) => ({
  major: index % 5 === 0,
  x: (index - 12) * 0.1,
}));

/** A steel peg driven into the ground to hold one end of the tape. */
function TapePeg() {
  return (
    <mesh castShadow position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.012, 0.009, 0.09, 8]} />
      <MetalMaterial color={BIOME_COLORS.wireSteel} roughness={0.35} />
    </mesh>
  );
}

/** A graduated fiberglass tape, pegged at both ends of a transect. */
export function SurveyTape({ marked }: { readonly marked: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[2.45, 0.005, 0.046]} />
        <meshStandardMaterial
          color={marked ? BIOME_COLORS.transectYellow : BIOME_COLORS.boneIvory}
          roughness={0.58}
        />
      </mesh>
      {Arr.map(TICKS, ({ major, x }) => (
        <mesh key={x} position={[x, 0.023, major ? 0 : -0.01]}>
          <boxGeometry args={[0.009, 0.001, major ? 0.04 : 0.018]} />
          <meshStandardMaterial
            color={BIOME_COLORS.transectBlack}
            roughness={0.8}
          />
        </mesh>
      ))}
      <group position={[-1.22, 0, 0]}>
        <TapePeg />
      </group>
      <group position={[1.22, 0, 0]}>
        <TapePeg />
      </group>
    </group>
  );
}

/** A wire survey pin with a small folded tab. The boundary pin is taller. */
export function SurveyFlag({
  boundary = false,
}: {
  readonly boundary?: boolean;
}) {
  return (
    <group scale={boundary ? 1.65 : 1}>
      <mesh castShadow position={[0, 0.118, 0]}>
        <cylinderGeometry args={[0.0045, 0.0045, 0.25, 6]} />
        <MetalMaterial color={BIOME_COLORS.wireSteel} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0.042, 0.217, 0]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.084, 0.053, 0.003]} />
        <meshStandardMaterial
          color={
            boundary ? BIOME_COLORS.predatorOrange : BIOME_COLORS.transectYellow
          }
          roughness={0.48}
        />
      </mesh>
    </group>
  );
}

function FrameRail({ side }: { readonly side: "end" | "side" }) {
  return (
    <mesh castShadow receiveShadow>
      <boxGeometry
        args={side === "end" ? [0.742, 0.04, 0.042] : [0.658, 0.04, 0.042]}
      />
      <SurfaceMaterial
        bump={0.6}
        color={BIOME_COLORS.quadratWood}
        repeat={[3, 1]}
        roughness={0.65}
        surface="wood"
      />
    </mesh>
  );
}

/** A timber quadrat with brass corner plates and crossed nylon strands. */
export function SurveyFrame() {
  return (
    <group position={[0, 0.02, 0]}>
      {Arr.map(RAILS, (offset) => (
        <group key={offset}>
          <group position={[0, 0, offset]}>
            <FrameRail side="end" />
          </group>
          <group position={[offset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <FrameRail side="side" />
          </group>
          {Arr.map(RAILS, (z) => (
            <mesh key={z} position={[offset, 0.021, z]}>
              <boxGeometry args={[0.044, 0.003, 0.044]} />
              <MetalMaterial color={BIOME_COLORS.brassMetal} roughness={0.34} />
            </mesh>
          ))}
        </group>
      ))}
      {Arr.map(STRANDS, (offset) => (
        <group key={offset}>
          <mesh position={[0, 0.014, offset]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.002, 0.002, 0.66, 5]} />
            <meshStandardMaterial
              color={BIOME_COLORS.boneIvory}
              roughness={0.65}
            />
          </mesh>
          <mesh position={[offset, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.002, 0.002, 0.66, 5]} />
            <meshStandardMaterial
              color={BIOME_COLORS.boneIvory}
              roughness={0.65}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
