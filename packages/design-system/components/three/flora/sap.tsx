import { BOTANY_COLORS } from "@repo/design-system/lib/material/botany";

/** A bead that tracks dissolved sugar or the cohesion of a water column. */
export function SapDroplet({ fluid }: { readonly fluid: "sucrose" | "water" }) {
  const water = fluid === "water";
  const tint = water ? BOTANY_COLORS.cohesionCyan : BOTANY_COLORS.sucroseGold;
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.032, 14, 12]} />
        <meshPhysicalMaterial
          clearcoat={0.9}
          color={tint}
          emissive={water ? tint : BOTANY_COLORS.agarGlow}
          emissiveIntensity={0.22}
          roughness={0.14}
        />
      </mesh>
      {water ? (
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.0045, 0.0045, 0.058, 8]} />
          <meshStandardMaterial
            color={BOTANY_COLORS.vaporMist}
            emissive={tint}
            emissiveIntensity={0.35}
          />
        </mesh>
      ) : null}
    </group>
  );
}
