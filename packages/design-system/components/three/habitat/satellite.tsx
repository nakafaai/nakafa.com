import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import {
  BAFFLE_PROFILE,
  BUS,
  BUS_RIBS,
  CERES_PROFILE,
  DISH_PROFILE,
  NOZZLE_PROFILE,
  octagonalBus,
  SOLAR_WING,
  solarBayCenters,
  THRUSTERS,
} from "@repo/design-system/components/three/habitat/craft";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { surfaceMaps } from "@repo/design-system/components/three/surface/maps";
import { solarTexture } from "@repo/design-system/components/three/surface/solar";
import { BIOLOGY_COLORS } from "@repo/design-system/lib/material/biology";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Array as Arr, Record as Rec } from "effect";
import { useEffect, useMemo } from "react";
import type { Texture } from "three";
import {
  BufferAttribute,
  BufferGeometry,
  MeshPhysicalMaterial,
  RepeatWrapping,
} from "three";

/** How many tiles of crinkled Kapton foil cross one scene unit of the bus. */
const FOIL_TILES = 5;

/** The roll angle that points the satellite's nadir instrument deck toward Earth. */
const NADIR_ROLL = -0.74;

/** Brushed aluminium deployment yoke struts connecting the bus to the solar wing. */
const YOKE_LEFT = [
  [-0.048, 0.012, BUS.centerZ + BUS.length / 2 - 0.01],
  [-0.082, 0.008, SOLAR_WING.rootZ + 0.015],
] as const;
const YOKE_RIGHT = [
  [0.048, 0.012, BUS.centerZ + BUS.length / 2 - 0.01],
  [0.082, 0.008, SOLAR_WING.rootZ + 0.015],
] as const;

/** Tripod feed-horn struts rising from the parabolic high-gain dish. */
const FEED_STRUTS = Arr.makeBy(3, (index) => {
  const angle = (index / 3) * Math.PI * 2;
  return [
    [Math.cos(angle) * 0.068, 0.02, Math.sin(angle) * 0.068] as const,
    [0, 0.068, 0] as const,
  ] as const;
});

/** Copies a shared surface texture with repeat wrapping for disposal by this part. */
function tiled(texture: Texture) {
  const copy = texture.clone();
  copy.wrapS = RepeatWrapping;
  copy.wrapT = RepeatWrapping;
  copy.needsUpdate = true;
  return copy;
}

/**
 * Shared physical materials of the spacecraft: crinkled gold Kapton MLI foil,
 * brushed aluminium trusses, white thermal-painted antenna dish, dark thruster
 * nozzles, and glossy monocrystalline silicon solar cells.
 */
function useSatelliteMaterials() {
  const resources = useMemo(() => {
    const crinkle = tiled(surfaceMaps("cast").normal);
    const brushedNormal = tiled(surfaceMaps("brushed").normal);
    const brushedFinish = tiled(surfaceMaps("brushed").finish);
    const cells = tiled(solarTexture(4, 4));
    const foil = new MeshPhysicalMaterial({
      color: ECOLOGY_COLORS.satelliteFoil,
      envMapIntensity: 1.5,
      metalness: 1,
      normalMap: crinkle,
      roughness: 0.3,
    });
    foil.normalScale.setScalar(0.85);
    const metal = new MeshPhysicalMaterial({
      color: ECOLOGY_COLORS.satelliteMetal,
      metalness: 0.9,
      normalMap: brushedNormal,
      roughness: 0.4,
      roughnessMap: brushedFinish,
    });
    const nozzle = new MeshPhysicalMaterial({
      color: ECOLOGY_COLORS.satelliteNozzle,
      metalness: 0.85,
      normalMap: brushedNormal,
      roughness: 0.42,
      roughnessMap: brushedFinish,
    });
    const dish = new MeshPhysicalMaterial({
      color: ECOLOGY_COLORS.satelliteDish,
      normalMap: brushedNormal,
      roughness: 0.5,
    });
    const panel = new MeshPhysicalMaterial({
      clearcoat: 0.55,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.55,
      map: cells,
      metalness: 0.12,
      roughness: 0.3,
    });
    const dark = new MeshPhysicalMaterial({
      color: ECOLOGY_COLORS.satelliteNozzle,
      metalness: 0.25,
      roughness: 0.72,
    });
    return {
      materials: { dark, dish, foil, metal, nozzle, panel },
      textures: [crinkle, brushedNormal, brushedFinish, cells],
    };
  }, []);

  useEffect(
    () => () => {
      for (const material of Rec.values(resources.materials)) {
        material.dispose();
      }
      for (const texture of resources.textures) {
        texture.dispose();
      }
    },
    [resources]
  );

  return resources.materials;
}

/**
 * The procedural Earth-observing spacecraft (Terra): an octagonal gold Kapton
 * foil bus carrying five nadir optical instruments (MODIS, CERES, MISR, ASTER,
 * MOPITT), a zenith parabolic high-gain dish, aft propulsion nozzles, and a
 * cantilevered five-bay monocrystalline solar wing.
 */
export function Satellite() {
  const materials = useSatelliteMaterials();
  const bays = useMemo(() => solarBayCenters(), []);
  const busGeometry = useMemo(() => {
    const data = octagonalBus(BUS.length, BUS.radius, BUS.bevel, FOIL_TILES);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(data.positions, 3));
    geometry.setAttribute("normal", new BufferAttribute(data.normals, 3));
    geometry.setAttribute("uv", new BufferAttribute(data.uvs, 2));
    geometry.computeBoundingSphere();
    return geometry;
  }, []);

  useEffect(() => () => busGeometry.dispose(), [busGeometry]);

  return (
    <group>
      {/* Main spacecraft bus and instruments oriented so nadir faces Earth. */}
      <group position={[0, 0, BUS.centerZ]} rotation={[0, 0, NADIR_ROLL]}>
        <mesh
          castShadow
          geometry={busGeometry}
          material={materials.foil}
          receiveShadow
        />

        {/* Structural brushed-aluminium bulkhead ribs */}
        {Arr.map(BUS_RIBS, (z) => (
          <mesh
            castShadow
            key={z}
            material={materials.metal}
            position={[0, 0, z]}
            rotation={[Math.PI / 2, Math.PI / 8, 0]}
          >
            <cylinderGeometry
              args={[BUS.radius * 1.032, BUS.radius * 1.032, 0.014, 8]}
            />
          </mesh>
        ))}

        {/* Thermal radiator louvre plate on anti-sun side */}
        <mesh
          castShadow
          material={materials.dish}
          position={[-BUS.radius * 0.96, 0.015, 0.02]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <boxGeometry args={[0.095, 0.01, 0.24]} />
        </mesh>

        {/* Nadir Earth-facing scientific instrument deck (-y in bus frame) */}
        <group position={[0, -BUS.radius * 0.92, 0]}>
          {/* MODIS primary imaging spectroradiometer with open scan baffle */}
          <group position={[0, 0, -0.08]}>
            <mesh castShadow material={materials.metal}>
              <Turn profile={BAFFLE_PROFILE} />
            </mesh>
            <mesh position={[0, -0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.031, 24]} />
              <Matter
                color={BIOLOGY_COLORS.lensBlue}
                of="glass"
                opacity={0.8}
              />
            </mesh>
            {/* Open calibration door */}
            <mesh
              castShadow
              material={materials.foil}
              position={[0.044, -0.032, 0]}
              rotation={[0, 0, -0.65]}
            >
              <boxGeometry args={[0.005, 0.048, 0.052]} />
            </mesh>
          </group>

          {/* CERES twin Earth-radiation radiometers */}
          {Arr.map([-0.038, 0.038] as const, (x) => (
            <group key={x} position={[x, -0.004, 0.065]}>
              <mesh castShadow material={materials.dish}>
                <Turn profile={CERES_PROFILE} />
              </mesh>
              <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.016, 20]} />
                <meshPhysicalMaterial
                  color={ECOLOGY_COLORS.satelliteNozzle}
                  roughness={0.3}
                />
              </mesh>
            </group>
          ))}

          {/* MISR multi-angle imaging bank */}
          <group position={[0, -0.012, 0.145]}>
            <mesh castShadow material={materials.foil}>
              <boxGeometry args={[0.072, 0.032, 0.068]} />
            </mesh>
            {Arr.map([-0.4, 0, 0.4] as const, (pitch) => (
              <mesh
                castShadow
                key={pitch}
                material={materials.dark}
                position={[0, -0.02, pitch * 0.042]}
                rotation={[pitch, 0, 0]}
              >
                <cylinderGeometry args={[0.009, 0.011, 0.024, 16]} />
              </mesh>
            ))}
          </group>

          {/* ASTER thermal/visible imager housing */}
          <mesh
            castShadow
            material={materials.foil}
            position={[0, -0.014, -0.175]}
          >
            <boxGeometry args={[0.088, 0.038, 0.065]} />
          </mesh>
        </group>

        {/* Zenith high-gain parabolic dish antenna (+y in bus frame) */}
        <group position={[0.018, BUS.radius * 0.94, -0.05]}>
          <mesh castShadow material={materials.metal} position={[0, 0.048, 0]}>
            <cylinderGeometry args={[0.008, 0.011, 0.096, 16]} />
          </mesh>
          <group position={[0, 0.095, 0]} rotation={[0.38, 0.25, -0.45]}>
            <mesh castShadow material={materials.dish}>
              <Turn profile={DISH_PROFILE} />
            </mesh>
            <mesh castShadow material={materials.dark} position={[0, 0.068, 0]}>
              <cylinderGeometry args={[0.009, 0.012, 0.02, 16]} />
            </mesh>
            {Arr.map(FEED_STRUTS, (path) => (
              <mesh
                castShadow
                key={`${path[0][0]}:${path[0][2]}`}
                material={materials.metal}
              >
                <Sweep ends="flat" path={path} radius={0.0022} />
              </mesh>
            ))}
          </group>

          {/* S-band telemetry mast */}
          <group position={[-0.035, 0.036, 0.13]}>
            <mesh castShadow material={materials.metal}>
              <cylinderGeometry args={[0.0035, 0.0045, 0.072, 12]} />
            </mesh>
            <mesh castShadow material={materials.dish} position={[0, 0.04, 0]}>
              <sphereGeometry args={[0.011, 16, 12]} />
            </mesh>
          </group>
        </group>

        {/* Aft propulsion ring and four dark thruster nozzles */}
        <group position={[0, 0, -BUS.length / 2]}>
          <mesh
            castShadow
            material={materials.metal}
            position={[0, 0, -0.012]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.072, 0.082, 0.024, 24]} />
          </mesh>
          {Arr.map(THRUSTERS, ([x, y]) => (
            <mesh
              castShadow
              key={`${x}:${y}`}
              material={materials.nozzle}
              position={[x, y, -0.034]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <Turn profile={NOZZLE_PROFILE} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Cantilevered solar-array deployment yoke and five monocrystalline panels */}
      <mesh castShadow material={materials.metal}>
        <Sweep ends="flat" path={YOKE_LEFT} radius={0.006} />
      </mesh>
      <mesh castShadow material={materials.metal}>
        <Sweep ends="flat" path={YOKE_RIGHT} radius={0.006} />
      </mesh>
      <mesh
        castShadow
        material={materials.metal}
        position={[0, 0.008, SOLAR_WING.rootZ - 0.008]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.012, 0.012, 0.19, 16]} />
      </mesh>

      <group rotation={[0, 0, SOLAR_WING.tiltX]}>
        {/* Structural spine along the wing */}
        <mesh
          castShadow
          material={materials.metal}
          position={[0, -0.006, SOLAR_WING.rootZ + 0.285]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.0055, 0.0055, 0.56, 12]} />
        </mesh>

        {Arr.map(bays, (z, index) => (
          <group key={z} position={[0, 0, z]}>
            {/* Silver brushed-aluminium panel frame */}
            <mesh castShadow material={materials.metal} receiveShadow>
              <boxGeometry
                args={[
                  SOLAR_WING.panelWidth,
                  SOLAR_WING.thick,
                  SOLAR_WING.panelLength,
                ]}
              />
            </mesh>
            {/* Sun-facing monocrystalline silicon cell face */}
            <mesh
              material={materials.panel}
              position={[0, SOLAR_WING.thick / 2 + 0.0005, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry
                args={[
                  SOLAR_WING.panelWidth - 0.014,
                  SOLAR_WING.panelLength - 0.01,
                ]}
              />
            </mesh>
            {/* Dark rear thermal blanket backing */}
            <mesh
              material={materials.dark}
              position={[0, -SOLAR_WING.thick / 2 - 0.0005, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <planeGeometry
                args={[
                  SOLAR_WING.panelWidth - 0.014,
                  SOLAR_WING.panelLength - 0.01,
                ]}
              />
            </mesh>
            {/* Inter-panel hinge knuckles */}
            {index > 0
              ? Arr.map([-0.085, 0.085] as const, (x) => (
                  <mesh
                    castShadow
                    key={x}
                    material={materials.metal}
                    position={[
                      x,
                      0,
                      -(SOLAR_WING.panelLength + SOLAR_WING.gap) / 2,
                    ]}
                    rotation={[0, 0, Math.PI / 2]}
                  >
                    <cylinderGeometry args={[0.005, 0.005, 0.016, 10]} />
                  </mesh>
                ))
              : null}
          </group>
        ))}
      </group>
    </group>
  );
}
