import { MathAppearanceSchema } from "@nakafa/aksara-contracts/math/base";
import type { FormulaScope } from "@nakafa/aksara-contracts/math/formula/compile";
import {
  readFormula,
  readRelation,
} from "@nakafa/aksara-contracts/math/formula/parse";
import { Array as Arr, Match, Option, Result, Schema } from "effect";
import { labelPoint } from "@/lib/content/renderer/client/base/visual/formula";
import type { WriteNumber } from "@/lib/content/renderer/client/base/visual/notation";
import {
  notateFormula,
  notateSum,
  notateTuple,
  power,
  texNumber,
} from "@/lib/content/renderer/client/base/visual/notation";
import type {
  PlaneObject,
  PlaneVisual,
  SpaceObject,
  SpaceVisual,
} from "@/lib/content/renderer/client/base/visual/scene";

/** A line or a circle whose center lies this close to an axis reads as lying on it. */
const ZERO_TOLERANCE = 1e-9;
/** A polygon or polyline with more corners than this reads as a shape, not a list of points. */
const MOST_VERTICES = 4;

/**
 * One row of a scene's key, the footer of a scene that authors no readouts: a
 * labelled object, named by its rich label and dotted in its color, beside the
 * KaTeX expression it reads as on its axes; or, for a scene with nothing to
 * read, one axis beside the interval it shows.
 */
const SceneFactSchema = Schema.Union([
  Schema.Struct({
    appearance: MathAppearanceSchema,
    key: Schema.String,
    kind: Schema.Literal("label"),
    value: Schema.String,
  }),
  Schema.Struct({
    key: Schema.Literals(["x", "y", "z"]),
    kind: Schema.Literal("axis"),
    value: Schema.String,
  }),
]);
type SceneFact = typeof SceneFactSchema.Type;

/** What a label anchor names in either dimension: its rich label's key and the object it marks. */
type Anchor = Pick<
  NonNullable<PlaneVisual["labels"]>[number],
  "key" | "objectId"
>;

const COMPARISONS = {
  "<": " < ",
  "<=": " \\le ",
  "=": " = ",
  ">": " > ",
  ">=": " \\ge ",
} as const;

/** Writes a formula the contract already checked as KaTeX TeX, or nothing when it does not parse. */
function formulaTex(formula: string, write: WriteNumber) {
  return readFormula(formula).pipe(
    Result.getSuccess,
    Option.map((node) => notateFormula(node, write))
  );
}

/** Writes an equation or an inequality as KaTeX TeX: its two sides and the comparison between them. */
function relationTex(relation: string, write: WriteNumber) {
  return readRelation(relation).pipe(
    Result.getSuccess,
    Option.map(
      ({ comparison, left, right }) =>
        `${notateFormula(left, write)}${COMPARISONS[comparison]}${notateFormula(right, write)}`
    )
  );
}

/** The equation of the line through two points: `x = 3` when it stands upright, else `y = mx + c`. */
function lineTex(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  write: WriteNumber
) {
  const run = to.x - from.x;
  if (Math.abs(run) < ZERO_TOLERANCE) {
    return `x = ${notateSum([{ coefficient: from.x, variable: "" }], write)}`;
  }
  const slope = (to.y - from.y) / run;
  return `y = ${notateSum(
    [
      { coefficient: slope, variable: "x" },
      { coefficient: from.y - slope * from.x, variable: "" },
    ],
    write
  )}`;
}

/** One squared offset of a circle's equation: `x^{2}` about the origin, `(x - 2)^{2}` elsewhere. */
function squaredOffset(variable: string, center: number, write: WriteNumber) {
  if (Math.abs(center) < ZERO_TOLERANCE) {
    return power(variable, 2, write);
  }
  const sign = center > 0 ? " - " : " + ";
  return `(${variable}${sign}${texNumber(Math.abs(center), write)})^{${texNumber(2, write)}}`;
}

/** The parametric pair `(x(t), y(t))` of a curve, or nothing when either formula does not parse. */
function pairTex(x: string, y: string, write: WriteNumber) {
  return Option.map(
    Option.all([formulaTex(x, write), formulaTex(y, write)]),
    ([first, second]) => `(${first}, ${second})`
  );
}

/** A dependent variable set equal to a formula: `y = 2x + 1`, or `r = 2\theta` for a polar curve. */
function equalTo(variable: string, formula: Option.Option<string>) {
  return Option.map(formula, (tex) => `${variable} = ${tex}`);
}

/** The corners of a small shape as a list of points, or nothing for a shape with many corners. */
function cornersTex(
  vertices: readonly (readonly number[])[],
  write: WriteNumber
) {
  return vertices.length > MOST_VERTICES
    ? Option.none()
    : Option.some(
        Arr.join(
          Arr.map(vertices, (vertex) => notateTuple(vertex, write)),
          ", "
        )
      );
}

/**
 * What a labelled plane object reads as on its axes at the sliders' current
 * values, as KaTeX TeX: a point's coordinates, a vector's components, a curve's
 * equation, a small shape's corners, or an arc's angle. A formula that is not
 * finite there reads nothing, as the scene draws nothing for it.
 */
function planeReading(
  object: PlaneObject,
  scope: FormulaScope,
  write: WriteNumber
): Option.Option<string> {
  const xy = ({ x, y }: { readonly x: number; readonly y: number }) => [x, y];
  const none = () => Option.none<string>();
  return Match.value(object).pipe(
    Match.discriminatorsExhaustive("kind")({
      arc: ({ sweepDegrees }) =>
        Option.some(`${texNumber(Math.abs(sweepDegrees), write)}^{\\circ}`),
      circle: ({ center, radius }) =>
        Option.some(
          `${squaredOffset("x", center.x, write)} + ${squaredOffset("y", center.y, write)} = ${texNumber(radius * radius, write)}`
        ),
      function: ({ formula, inputAxis }) =>
        equalTo(inputAxis === "y" ? "x" : "y", formulaTex(formula, write)),
      implicit: ({ equation }) => relationTex(equation, write),
      line: ({ through }) =>
        Option.some(lineTex(through[0], through[1], write)),
      loop: none,
      marker: (marker) =>
        Option.map(labelPoint({ x: marker.x, y: marker.y }, scope), (at) =>
          notateTuple(xy(at), write)
        ),
      parametric: ({ x, y }) => pairTex(x, y, write),
      path: none,
      point: ({ at }) => Option.some(notateTuple(xy(at), write)),
      polar: ({ radius }) => equalTo("r", formulaTex(radius, write)),
      polygon: ({ vertices }) => cornersTex(Arr.map(vertices, xy), write),
      polyline: ({ vertices }) => cornersTex(Arr.map(vertices, xy), write),
      quadratic: ({ coefficients, inputAxis }) =>
        Option.some(
          `${inputAxis === "x" ? "y" : "x"} = ${notateSum(
            [
              {
                coefficient: coefficients.a,
                variable: power(inputAxis, 2, write),
              },
              { coefficient: coefficients.b, variable: inputAxis },
              { coefficient: coefficients.c, variable: "" },
            ],
            write
          )}`
        ),
      ray: ({ from, through }) => Option.some(lineTex(from, through, write)),
      region: ({ inequalities }) =>
        Option.map(
          Option.all(Arr.map(inequalities, (each) => relationTex(each, write))),
          (each) => Arr.join(each, ", ")
        ),
      segment: ({ from, to }) => cornersTex([xy(from), xy(to)], write),
      vector: ({ from, to }) =>
        Option.some(notateTuple([to.x - from.x, to.y - from.y], write)),
    })
  );
}

/** What a labelled space object reads as on its axes, as KaTeX TeX: a point, vector, segment, or box size. */
function spaceReading(
  object: SpaceObject,
  write: WriteNumber
): Option.Option<string> {
  const xyz = ({
    x,
    y,
    z,
  }: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
  }) => [x, y, z];
  if (object.kind === "point") {
    return Option.some(notateTuple(xyz(object.at), write));
  }
  if (object.kind === "vector") {
    return Option.some(
      notateTuple(
        [
          object.to.x - object.from.x,
          object.to.y - object.from.y,
          object.to.z - object.from.z,
        ],
        write
      )
    );
  }
  if (object.kind === "segment") {
    return cornersTex([xyz(object.from), xyz(object.to)], write);
  }
  if (object.kind === "cuboid") {
    const { height, length, width } = object.size;
    return Option.some(
      Arr.join(
        Arr.map([length, height, width], (value) => texNumber(value, write)),
        " \\times "
      )
    );
  }
  return Option.none();
}

/** The interval each axis shows as KaTeX TeX, the facts of a scene that labels nothing it can read. */
function axisFacts(scene: PlaneVisual | SpaceVisual, write: WriteNumber) {
  const axes =
    scene.space === "plane"
      ? ([
          ["x", scene.frame.x],
          ["y", scene.frame.y],
        ] as const)
      : ([
          ["x", scene.frame.x],
          ["y", scene.frame.y],
          ["z", scene.frame.z],
        ] as const);
  return Arr.map(
    axes,
    ([axis, range]): SceneFact => ({
      key: axis,
      kind: "axis",
      value: `[${texNumber(range.min, write)};\\ ${texNumber(range.max, write)}]`,
    })
  );
}

/**
 * The key of a scene without readouts, read again whenever a slider moves:
 * each rich label once, in the order the scene anchors it, beside the KaTeX
 * expression its object reads as on the axes. A label whose object reads
 * nothing, such as a long curve or a solid, is left out, and a scene with no
 * label left shows the interval of each axis, so no scene's footer is empty.
 */
export function sceneKey(
  scene: PlaneVisual | SpaceVisual,
  scope: FormulaScope,
  write: WriteNumber
): readonly SceneFact[] {
  const read = (objectId: string) =>
    scene.space === "plane"
      ? Option.flatMap(
          Arr.findFirst(scene.objects, ({ id }) => id === objectId),
          (object) =>
            Option.map(planeReading(object, scope, write), (value) => ({
              appearance: object.appearance,
              value,
            }))
        )
      : Option.flatMap(
          Arr.findFirst(scene.objects, ({ id }) => id === objectId),
          (object) =>
            Option.map(spaceReading(object, write), (value) => ({
              appearance: object.appearance,
              value,
            }))
        );
  const labels: readonly Anchor[] = scene.labels ?? [];
  const anchors = Arr.dedupeWith(
    labels,
    (first, second) => first.key === second.key
  );
  const facts = Arr.filterMap(anchors, ({ key, objectId }) =>
    Option.match(read(objectId), {
      onNone: () => Result.failVoid,
      onSome: ({ appearance, value }) =>
        Result.succeed<SceneFact>({ appearance, key, kind: "label", value }),
    })
  );
  return Arr.isReadonlyArrayNonEmpty(facts) ? facts : axisFacts(scene, write);
}
