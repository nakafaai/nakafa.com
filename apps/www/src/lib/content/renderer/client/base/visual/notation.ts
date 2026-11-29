import type { FormulaNode } from "@nakafa/aksara-contracts/math/formula/syntax";
import { Array as Arr, Match, Option, Record as Rec, Schema } from "effect";

/**
 * One run of math written as text, the way a scene's footer shows it without
 * KaTeX: signs and digits, a variable in italics, or a raised or lowered run.
 */
export type Notation =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "name"; readonly text: string }
  | { readonly kind: "sup"; readonly runs: readonly Notation[] }
  | { readonly kind: "sub"; readonly runs: readonly Notation[] };

const NotationRunsSchema = Schema.Array(
  Schema.suspend((): Schema.Codec<Notation> => NotationSchema)
);

/** The schema of one run of math written as text. */
export const NotationSchema: Schema.Codec<Notation> = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("text"), text: Schema.String }),
  Schema.Struct({ kind: Schema.Literal("name"), text: Schema.String }),
  Schema.Struct({ kind: Schema.Literal("sup"), runs: NotationRunsSchema }),
  Schema.Struct({ kind: Schema.Literal("sub"), runs: NotationRunsSchema }),
]);

/** Writes one number in the reader's locale: `0.5` in English, `0,5` in Indonesian and German. */
export type WriteNumber = (value: number) => string;

/** A value this close to zero reads as zero, so a float's dust never shows. */
const ZERO_TOLERANCE = 1e-9;
const MINUS = "−";
const DIGIT_START = /^\d/u;
const WORD_START = /^[a-z]/u;

const text = (value: string): Notation => ({ kind: "text", text: value });
const name = (value: string): Notation => ({ kind: "name", text: value });
const sup = (runs: readonly Notation[]): Notation => ({ kind: "sup", runs });
const sub = (runs: readonly Notation[]): Notation => ({ kind: "sub", runs });

/** How tightly each form binds its operands, from a sum to a single symbol. */
const SUM = 1;
const PRODUCT = 2;
const NEGATION = 3;
const POWER = 4;
const ATOM = 5;
const OPERATOR_PRECEDENCE = {
  "+": SUM,
  "-": SUM,
  "*": PRODUCT,
  "/": PRODUCT,
  "^": POWER,
} as const;

/** The symbols a formula's names stand for: a constant or an angle written as its letter. */
const SYMBOLS: Readonly<Record<string, Notation>> = {
  pi: text("π"),
  theta: name("θ"),
};

/** The functions that read as a word before their argument, with the word a textbook writes. */
const FUNCTION_WORDS: Readonly<Record<string, string>> = {
  acos: "arccos",
  asin: "arcsin",
  atan: "arctan",
  sign: "sgn",
};

/** How tightly a node binds, so a looser operand takes parentheses. */
function precedenceOf(node: FormulaNode): number {
  if (node.kind === "binary") {
    return OPERATOR_PRECEDENCE[node.operator];
  }
  if (node.kind === "negate") {
    return NEGATION;
  }
  return ATOM;
}

const grouped = (runs: readonly Notation[]) => [text("("), ...runs, text(")")];

/** Joins groups of runs with a separator between each two, such as the arguments of a call. */
export function joinRuns(
  groups: readonly (readonly Notation[])[],
  separator: string
): readonly Notation[] {
  return Arr.flatMap(groups, (group, index) =>
    index === 0 ? group : [text(separator), ...group]
  );
}

/** Whether a node is a quotient, which a product groups so `(1/2)x` never reads as `1/(2x)`. */
const isQuotient = (node: FormulaNode) =>
  node.kind === "binary" && node.operator === "/";

/** A run that starts with a digit, which a product joins with a dot rather than side by side. */
function startsWithDigit(runs: readonly Notation[]) {
  return Option.exists(
    Arr.head(runs),
    (run) => run.kind === "text" && DIGIT_START.test(run.text)
  );
}

/** A run that starts with a function's word, which stands a space apart from a factor before it. */
function startsWithWord(runs: readonly Notation[]) {
  return Option.exists(
    Arr.head(runs),
    (run) => run.kind === "text" && WORD_START.test(run.text)
  );
}

/** Writes a formula tree as runs of text: `3(1 − x)`, `x²`, `√(x + 1)`, `log₂(x)`. */
export function notateFormula(
  node: FormulaNode,
  write: WriteNumber
): readonly Notation[] {
  const notate = (inner: FormulaNode) => notateFormula(inner, write);
  const operand = (inner: FormulaNode, minimum: number) =>
    precedenceOf(inner) < minimum ? grouped(notate(inner)) : notate(inner);

  return Match.value(node).pipe(
    Match.discriminatorsExhaustive("kind")({
      binary: ({ left, operator, right }) =>
        Match.value(operator).pipe(
          Match.when("+", () => [
            ...operand(left, SUM),
            text(" + "),
            ...operand(right, PRODUCT),
          ]),
          Match.when("-", () => [
            ...operand(left, SUM),
            text(` ${MINUS} `),
            ...operand(right, PRODUCT),
          ]),
          Match.when("*", () => {
            const factors = [
              isQuotient(left) ? grouped(notate(left)) : operand(left, PRODUCT),
              precedenceOf(right) === NEGATION
                ? grouped(notate(right))
                : operand(right, PRODUCT),
            ] as const;
            if (startsWithDigit(factors[1])) {
              return [...factors[0], text("·"), ...factors[1]];
            }
            return startsWithWord(factors[1])
              ? [...factors[0], text(" "), ...factors[1]]
              : [...factors[0], ...factors[1]];
          }),
          Match.when("/", () => [
            ...operand(left, PRODUCT),
            text("/"),
            ...operand(right, NEGATION),
          ]),
          Match.when("^", () => [...operand(left, ATOM), sup(notate(right))]),
          Match.exhaustive
        ),
      call: ({ args, callee }) => {
        const [first] = args;
        return Match.value(callee).pipe(
          Match.when("abs", () => [text("|"), ...notate(first), text("|")]),
          Match.when("sqrt", () => [text("√"), ...operand(first, ATOM)]),
          Match.when("cbrt", () => [text("∛"), ...operand(first, ATOM)]),
          Match.when("floor", () => [text("⌊"), ...notate(first), text("⌋")]),
          Match.when("ceil", () => [text("⌈"), ...notate(first), text("⌉")]),
          Match.when("exp", () => [name("e"), sup(notate(first))]),
          Match.orElse((word) => [
            text(
              `${Option.getOrElse(Rec.get(FUNCTION_WORDS, word), () => word)}(`
            ),
            ...joinRuns(Arr.map(args, notate), ", "),
            text(")"),
          ])
        );
      },
      logarithm: ({ base, value }) => [
        text("log"),
        sub(notate(base)),
        text("("),
        ...notate(value),
        text(")"),
      ],
      name: ({ name: written }) => [
        Option.getOrElse(Rec.get(SYMBOLS, written), () => name(written)),
      ],
      negate: ({ operand: inner }) => [text(MINUS), ...operand(inner, POWER)],
      number: ({ value }) => [text(write(value))],
    })
  );
}

/** One term of a polynomial: its coefficient and the power of a variable it multiplies, none for the constant. */
const TermSchema = Schema.Struct({
  coefficient: Schema.Finite,
  variable: Schema.Array(NotationSchema),
});
type Term = typeof TermSchema.Type;

/**
 * Writes a sum of terms as a textbook does: `2x² − 3x + 1`, skipping the zero
 * terms, writing a coefficient of one as its variable alone, and `0` when every
 * term is zero.
 */
export function notateSum(
  terms: readonly Term[],
  write: WriteNumber
): readonly Notation[] {
  const written = Arr.filter(
    terms,
    ({ coefficient }) => Math.abs(coefficient) >= ZERO_TOLERANCE
  );
  if (!Arr.isReadonlyArrayNonEmpty(written)) {
    return [text(write(0))];
  }
  return Arr.flatMap(written, ({ coefficient, variable }, index) => {
    const magnitude = Math.abs(coefficient);
    const sign =
      index === 0
        ? [...(coefficient < 0 ? [text(MINUS)] : [])]
        : [text(coefficient < 0 ? ` ${MINUS} ` : " + ")];
    const factor =
      Arr.isReadonlyArrayNonEmpty(variable) &&
      Math.abs(magnitude - 1) < ZERO_TOLERANCE
        ? []
        : [text(write(magnitude))];
    return [...sign, ...factor, ...variable];
  });
}

/** A variable raised to a power: `x` for the first power, `x²` for the second. */
export function power(variable: string, exponent: number, write: WriteNumber) {
  return exponent === 1
    ? [name(variable)]
    : [name(variable), sup([text(write(exponent))])];
}

/** Writes a point or a vector's components as a tuple, separated by semicolons where a decimal comma would blur them. */
export function notateTuple(
  values: readonly number[],
  write: WriteNumber
): readonly Notation[] {
  const written = Arr.map(values, (value) =>
    write(Math.abs(value) < ZERO_TOLERANCE ? 0 : value).replace("-", MINUS)
  );
  const separator = Arr.some(written, (value) => value.includes(","))
    ? "; "
    : ", ";
  return [text(`(${Arr.join(written, separator)})`)];
}

export { MINUS, name, sup, text };
