import type { Site } from "@repo/design-system/components/contents/physics/renewable-energy/wind/site";
import {
  ROTOR_RADIUS,
  SITE_GROUND,
  SITE_RISES,
  SITE_WIND,
} from "@repo/design-system/components/contents/physics/renewable-energy/wind/site";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Airflow } from "@repo/design-system/components/three/energy/airflow";
import { Rise } from "@repo/design-system/components/three/energy/rise";
import { Turbine } from "@repo/design-system/components/three/energy/turbine";
import { Sea } from "@repo/design-system/components/three/stage/sea";
import { Array as Arr } from "effect";
import { Suspense } from "react";

/**
 * The turbine at its site, in rotor radii: the land the site gives it, the
 * sea in front of the coast, and the wind through the rotor at the site's
 * speed, which sets how fast the rotor turns.
 */
export function WindScene({ site }: { readonly site: Site }) {
  const place = SITE_GROUND[site];

  return (
    <group>
      <Turbine metres={ROTOR_RADIUS} radius={1} wind={SITE_WIND[site]} />
      <CameraBounds exclude>
        <Airflow metres={ROTOR_RADIUS} radius={1} wind={SITE_WIND[site]} />
        {Arr.map(SITE_RISES[site], (rise) => (
          <Rise
            ground={place.ground}
            key={`${rise.at[0]}:${rise.land.radius}`}
            rise={rise}
          />
        ))}
        {"sea" in place ? (
          <Suspense fallback={null}>
            <Sea level={place.sea} swell={1.8} />
          </Suspense>
        ) : null}
      </CameraBounds>
    </group>
  );
}
