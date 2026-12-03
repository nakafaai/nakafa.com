import { chanceAt } from "@repo/design-system/components/three/field/noise";
import {
  colorStem,
  placeBlade,
} from "@repo/design-system/components/three/flora/placement";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { CatmullRomCurve3, Color, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const TURN = Math.PI * (3 - Math.sqrt(5));

/** The pale chevron across each leaflet of white clover. */
function cloverMark(along: number, across: number) {
  const band = (along - 0.42 - 0.22 * (1 - Math.abs(across))) / 0.07;
  return 0.75 * Math.exp(-band * band);
}

/** One globose clover flower head: dozens of narrow florets, the lowest spent and turned down. */
function cloverHead(centre: Vector3, seed: number) {
  const fresh = new Color(FLORA_COLORS.cloverBloom);
  const blush = new Color(FLORA_COLORS.cloverBlush);
  const spent = new Color(FLORA_COLORS.grassDry);
  return Arr.map(Arr.range(0, 43), (f) => {
    const rise = 1 - (f + 0.5) / 34;
    const pitch = Math.asin(Math.max(-0.85, rise));
    return placeBlade({
      base: f > 36 ? spent : blush,
      columns: 2,
      droop: 0.25,
      heading: f * TURN + chanceAt(f, 3, seed),
      length: 0.021 + chanceAt(f, 5, seed) * 0.006,
      origin: centre,
      outline: "obovate",
      pitch,
      rows: 4,
      tip: f > 36 ? spent : fresh,
      width: 0.0075,
    });
  });
}

/** Builds a patch of white clover: trifoliate leaves with chevrons on long stalks and globose flower heads. */
export function growClover(seed: number) {
  const stalk = new Color(FLORA_COLORS.stemGreen);
  const leafBase = new Color(FLORA_COLORS.cloverLeaf);
  const leafTip = new Color(FLORA_COLORS.shrubSun);
  const mark = { at: cloverMark, color: new Color(FLORA_COLORS.cloverMark) };
  const parts = Arr.flatMap(Arr.range(0, 21), (i) => {
    const ang = i * TURN + chanceAt(i, 1, seed) * 0.6;
    const rad = 0.03 + Math.sqrt((i + 0.5) / 22) * 0.2;
    const h = 0.07 + chanceAt(i, 3, seed) * 0.07;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad;
    const lean = 0.03 + chanceAt(i, 4, seed) * 0.03;
    const top = new Vector3(
      bx + Math.cos(ang) * lean,
      h,
      bz + Math.sin(ang) * lean
    );
    const petiole = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(bx, 0, bz),
        new Vector3(bx + Math.cos(ang) * lean * 0.2, h * 0.55, bz),
        top,
      ]),
      8,
      0.0022,
      5,
      false
    );
    const bloom = i % 7 === 3;
    const heads = bloom
      ? cloverHead(top, seed + i)
      : Arr.map(Arr.range(0, 2), (l) =>
          placeBlade({
            base: leafBase,
            columns: 6,
            droop: 0.12,
            heading: ang + (l * Math.PI * 2) / 3,
            length: 0.05 + chanceAt(i, 6, seed) * 0.014,
            mark,
            origin: top,
            outline: "obovate",
            pitch: 0.12 + chanceAt(i * 3 + l, 5, seed) * 0.2,
            rows: 8,
            tip: leafTip,
            width: 0.05,
          })
        );
    return [colorStem(petiole, stalk, stalk, 1), ...heads];
  });
  const patch = mergeGeometries(parts);
  for (const part of parts) {
    part.dispose();
  }
  return patch;
}
