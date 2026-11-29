import { MathAppearanceSchema } from "@nakafa/aksara-contracts/math/base";
import type { FormulaScope } from "@nakafa/aksara-contracts/math/formula/compile";
import {
  readFormula,
  readRelation,
} from "@nakafa/aksara-contracts/math/formula/parse";
import { Array as Arr, Match, Option, Result, Schema } from "effect";
import { labelPoint } from "@/lib/content/renderer/client/base/visual/formula";
import type {
  Notation,
  WriteNumber,
} from "@/lib/content/renderer/client/base/visual/notation";
import {
  joinRuns,
  MINUS,
  NotationSchema,
  name,
  notateFormula,
  notateSum,
  notateTuple,
  power,
  sup,
  text,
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
 * labelled object, named by its rich label and dotted in its color, beside what
 * it reads as on its axes; or, for a scene with nothing to read, one axis
 * beside the interval it shows.
 */
const SceneFactSchema = Schema.Union([
  Schema.Struct({
    appearance: MathAppearanceSchema,
    key: Schema.String,
    kind: Schema.Literal("label"),
    value: Schema.Array(NotationSchema),
  }),
  Schema.Struct({
    key: Schema.Literals(["x", "y", "z"]),
    kind: Schema.Literal("axis"),
    value: Schema.Array(NotationSchema),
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
  "<=": " ≤ ",
  "=": " = ",
  ">": " > ",
  ">=": " ≥ ",
} as const;

/** Writes a formula the contract already checked, or nothing when it does not parse. */
function formulaText(formula: string, write: WriteNumber) {
  return Option.map(Result.getSuccess(readFormula(formula)), (node) =>
    notateFormula(node, write)
  );
}

/** Writes an equation or an inequality: its two sides and the comparison between them. */
function relationText(relation: string, write: WriteNumber) {
  return Option.map(
    Result.getSuccess(readRelation(relation)),
    ({ comparison, left, right }) => [
      ...notateFormula(left, write),
      text(COMPARISONS[comparison]),
      ...notateFormula(right, write),
    ]
  );
}

/** The equation of the line through two points: `x = 3` when it stands upright, else `y = mx + c`. */
function lineText(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  write: WriteNumber
) {
  const run = to.x - from.x;
  if (Math.abs(run) < ZERO_TOLERANCE) {
    return [
      name("x"),
      text(" = "),
      ...notateSum([{ coefficient: from.x, variable: [] }], write),
    ];
  }
  const slope = (to.y - from.y) / run;
  return [
    name("y"),
    text(" = "),
    ...notateSum(
      [
        { coefficient: slope, variable: [name("x")] },
        { coefficient: from.y - slope * from.x, variable: [] },
      ],
      write
    ),
  ];
}

/** One squared offset of a circle's equation: `x²` about the origin, `(x − 2)²` elsewhere. */
function squaredOffset(variable: string, center: number, write: WriteNumber) {
  if (Math.abs(center) < ZERO_TOLERANCE) {
    return power(variable, 2, write);
  }
  return [
    text("("),
    name(variable),
    text(center > 0 ? ` ${MINUS} ` : " + "),
    text(write(Math.abs(center))),
    text(")"),
    sup([text(write(2))]),
  ];
}

/** The parametric pair `(x(t), y(t))` of a curve, or nothing when either formula does not parse. */
function pairText(x: string, y: string, write: WriteNumber) {
  return Option.map(
    Option.all([formulaText(x, write), formulaText(y, write)]),
    ([first, second]) => [text("("), ...first, text(", "), ...second, text(")")]
  );
}

/** A dependent variable set equal to a formula: `y = 2x + 1`, or `r = 2θ` for a polar curve. */
function equalTo(
  variable: string,
  formula: Option.Option<readonly Notation[]>
) {
  return Option.map(formula, (runs) => [name(variable), text(" = "), ...runs]);
}

/** The corners of a small shape as a list of points, or nothing for a shape with many corners. */
function cornersText(
  vertices: readonly (readonly number[])[],
  write: WriteNumber
) {
  return vertices.length > MOST_VERTICES
    ? Option.none()
    : Option.some(
        joinRuns(
          Arr.map(vertices, (vertex) => notateTuple(vertex, write)),
          ", "
        )
      );
}

/**
 * What a labelled plane object reads as on its axes at the sliders' current
 * values: a point's coordinates, a vector's components, a curve's equation, a
 * small shape's corners, or an arc's angle. A formula that is not finite there
 * reads nothing, as the scene draws nothing for it.
 */
function planeReading(
  object: PlaneObject,
  scope: FormulaScope,
  write: WriteNumber
): Option.Option<readonly Notation[]> {
  const xy = ({ x, y }: { readonly x: number; readonly y: number }) => [x, y];
  const none = () => Option.none<readonly Notation[]>();
  return Match.value(object).pipe(
    Match.discriminatorsExhaustive("kind")({
      arc: ({ sweepDegrees }) =>
        Option.some([text(`${write(Math.abs(sweepDegrees))}\u00b0`)]),
      circle: ({ center, radius }) =>
        Option.some([
          ...squaredOffset("x", center.x, write),
          text(" + "),
          ...squaredOffset("y", center.y, write),
          text(" = "),
          text(write(radius * radius)),
        ]),
      function: ({ formula, inputAxis }) =>
        equalTo(inputAxis === "y" ? "x" : "y", formulaText(formula, write)),
      implicit: ({ equation }) => relationText(equation, write),
      line: ({ through }) =>
        Option.some(lineText(through[0], through[1], write)),
      loop: none,
      marker: (marker) =>
        Option.map(labelPoint({ x: marker.x, y: marker.y }, scope), (at) =>
          notateTuple(xy(at), write)
        ),
      parametric: ({ x, y }) => pairText(x, y, write),
      path: none,
      point: ({ at }) => Option.some(notateTuple(xy(at), write)),
      polar: ({ radius }) => equalTo("r", formulaText(radius, write)),
      polygon: ({ vertices }) => cornersText(Arr.map(vertices, xy), write),
      polyline: ({ vertices }) => cornersText(Arr.map(vertices, xy), write),
      quadratic: ({ coefficients, inputAxis }) =>
        Option.some([
          name(inputAxis === "x" ? "y" : "x"),
          text(" = "),
          ...notateSum(
            [
              {
                coefficient: coefficients.a,
                variable: power(inputAxis, 2, write),
              },
              { coefficient: coefficients.b, variable: [name(inputAxis)] },
              { coefficient: coefficients.c, variable: [] },
            ],
            write
          ),
        ]),
      ray: ({ from, through }) => Option.some(lineText(from, through, write)),
      region: ({ inequalities }) =>
        Option.map(
          Option.all(
            Arr.map(inequalities, (each) => relationText(each, write))
          ),
          (each) => joinRuns(each, ", ")
        ),
      segment: ({ from, to }) => cornersText([xy(from), xy(to)], write),
      vector: ({ from, to }) =>
        Option.some(notateTuple([to.x - from.x, to.y - from.y], write)),
    })
  );
}

/** What a labelled space object reads as on its axes: a point's coordinates, a vector's components, or a box's size. */
function spaceReading(
  object: SpaceObject,
  write: WriteNumber
): Option.Option<readonly Notation[]> {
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
    return cornersText([xyz(object.from), xyz(object.to)], write);
  }
  if (object.kind === "cuboid") {
    const { height, length, width } = object.size;
    return Option.some([
      text(Arr.join(Arr.map([length, height, width], write), " × ")),
    ]);
  }
  return Option.none();
}

/** The interval each axis shows, the facts of a scene that labels nothing it can read. */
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
      value: [
        text(
          `[${Arr.join(Arr.map([range.min, range.max], write), "; ").replaceAll("-", MINUS)}]`
        ),
      ],
    })
  );
}

/**
 * The key of a scene without readouts, read again whenever a slider moves:
 * each rich label once, in the order the scene anchors it, beside what its
 * object reads as on the axes. A label whose object reads nothing, such as a
 * long curve or a solid, is left out, and a scene with no label left shows the
 * interval of each axis, so no scene's footer is empty.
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
