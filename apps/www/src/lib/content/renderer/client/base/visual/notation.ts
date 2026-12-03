import type { FormulaNode } from "@nakafa/aksara-contracts/math/formula/syntax";
import { Array as Arr, Match, Option, Record as Rec, Schema } from "effect";

/** Writes one number in the reader's locale: `0.5` in English, `0,5` in Indonesian and German. */
export type WriteNumber = (value: number) => string;

/** A value this close to zero reads as zero, so a float's dust never shows. */
const ZERO_TOLERANCE = 1e-9;
const DIGIT_START = /^\d/u;
const FRAC_START = /^\\frac\b/u;
const COMMAND_START = /^\\/u;
const COMMAND_END = /\\[a-zA-Z]+$/u;
const LETTER_START = /^[a-zA-Z]/u;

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

/** The symbols a formula's names stand for: a constant or an angle written as its TeX command. */
const SYMBOLS: Readonly<Record<string, string>> = {
  pi: "\\pi",
  theta: "\\theta",
};

/** Built-in KaTeX operator commands for mathematical functions. */
const FUNCTION_COMMANDS = {
  acos: "\\arccos",
  asin: "\\arcsin",
  atan: "\\arctan",
  cos: "\\cos",
  cosh: "\\cosh",
  cot: "\\cot",
  csc: "\\csc",
  ln: "\\ln",
  log: "\\log",
  max: "\\max",
  min: "\\min",
  sec: "\\sec",
  sign: "\\operatorname{sgn}",
  sin: "\\sin",
  sinh: "\\sinh",
  tan: "\\tan",
  tanh: "\\tanh",
} as const;

/** Formats one finite number as locale-aware KaTeX TeX, protecting decimal commas from punctuation spacing. */
export function texNumber(value: number, write: WriteNumber): string {
  const snapped = Math.abs(value) < ZERO_TOLERANCE ? 0 : value;
  return write(snapped).replaceAll(",", "{,}").replaceAll("\u2212", "-");
}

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

const grouped = (tex: string) => `(${tex})`;

/** Whether a node is a quotient, which takes a fraction in KaTeX. */
const isQuotient = (node: FormulaNode) =>
  node.kind === "binary" && node.operator === "/";

/** Writes a formula tree as clean KaTeX TeX: `3(1 - x)`, `x^{2}`, `\sqrt{x + 1}`, `\log_{2}(x)`. */
export function notateFormula(node: FormulaNode, write: WriteNumber): string {
  const notate = (inner: FormulaNode) => notateFormula(inner, write);
  const operand = (inner: FormulaNode, minimum: number) =>
    precedenceOf(inner) < minimum ? grouped(notate(inner)) : notate(inner);

  return Match.value(node).pipe(
    Match.discriminatorsExhaustive("kind")({
      binary: ({ left, operator, right }) =>
        Match.value(operator).pipe(
          Match.when(
            "+",
            () => `${operand(left, SUM)} + ${operand(right, PRODUCT)}`
          ),
          Match.when(
            "-",
            () => `${operand(left, SUM)} - ${operand(right, PRODUCT)}`
          ),
          Match.when("*", () => {
            const leftTex = isQuotient(left)
              ? notate(left)
              : operand(left, PRODUCT);
            const rightTex =
              precedenceOf(right) === NEGATION
                ? grouped(notate(right))
                : operand(right, PRODUCT);
            if (DIGIT_START.test(rightTex) || FRAC_START.test(rightTex)) {
              return `${leftTex} \\cdot ${rightTex}`;
            }
            const needsSpace =
              COMMAND_START.test(rightTex) ||
              isQuotient(left) ||
              (COMMAND_END.test(leftTex) && LETTER_START.test(rightTex));
            return needsSpace
              ? `${leftTex} ${rightTex}`
              : `${leftTex}${rightTex}`;
          }),
          Match.when("/", () => `\\frac{${notate(left)}}{${notate(right)}}`),
          Match.when("^", () => `${operand(left, ATOM)}^{${notate(right)}}`),
          Match.exhaustive
        ),
      call: ({ args, callee }) => {
        const [first] = args;
        return Match.value(callee).pipe(
          Match.when("abs", () => `|${notate(first)}|`),
          Match.when("sqrt", () => `\\sqrt{${notate(first)}}`),
          Match.when("cbrt", () => `\\sqrt[3]{${notate(first)}}`),
          Match.when("floor", () => `\\lfloor ${notate(first)} \\rfloor`),
          Match.when("ceil", () => `\\lceil ${notate(first)} \\rceil`),
          Match.when("exp", () => `e^{${notate(first)}}`),
          Match.orElse(
            (word) =>
              `${FUNCTION_COMMANDS[word]}(${Arr.join(Arr.map(args, notate), ", ")})`
          )
        );
      },
      logarithm: ({ base, value }) =>
        `\\log_{${notate(base)}}(${notate(value)})`,
      name: ({ name: written }) =>
        Option.getOrElse(Rec.get(SYMBOLS, written), () => written),
      negate: ({ operand: inner }) => `-${operand(inner, POWER)}`,
      number: ({ value }) => texNumber(value, write),
    })
  );
}

/** One term of a polynomial: its coefficient and the variable factor it multiplies, empty for the constant. */
const TermSchema = Schema.Struct({
  coefficient: Schema.Finite,
  variable: Schema.String,
});
type Term = typeof TermSchema.Type;

/** The leading or joining sign of one non-zero term in a sum. */
function termSign(negative: boolean, leading: boolean): string {
  if (leading) {
    return negative ? "-" : "";
  }
  return negative ? " - " : " + ";
}

/**
 * Writes a sum of terms as KaTeX TeX: `2x^{2} - 3x + 1`, skipping the zero
 * terms, writing a coefficient of one as its variable alone, and `0` when every
 * term is zero.
 */
export function notateSum(terms: readonly Term[], write: WriteNumber): string {
  const written = Arr.filter(
    terms,
    ({ coefficient }) => Math.abs(coefficient) >= ZERO_TOLERANCE
  );
  if (!Arr.isReadonlyArrayNonEmpty(written)) {
    return texNumber(0, write);
  }
  return Arr.join(
    Arr.map(written, ({ coefficient, variable }, index) => {
      const magnitude = Math.abs(coefficient);
      const sign = termSign(coefficient < 0, index === 0);
      const factor =
        variable !== "" && Math.abs(magnitude - 1) < ZERO_TOLERANCE
          ? ""
          : texNumber(magnitude, write);
      return `${sign}${factor}${variable}`;
    }),
    ""
  );
}

/** A variable raised to a power: `x` for the first power, `x^{2}` for the second. */
export function power(variable: string, exponent: number, write: WriteNumber) {
  return exponent === 1
    ? variable
    : `${variable}^{${texNumber(exponent, write)}}`;
}

/** Writes a point or a vector's components as a KaTeX tuple, separated by semicolons where a decimal comma would blur them. */
export function notateTuple(
  values: readonly number[],
  write: WriteNumber
): string {
  const raw = Arr.map(values, (value) =>
    write(Math.abs(value) < ZERO_TOLERANCE ? 0 : value)
  );
  const separator = Arr.some(raw, (value) => value.includes(","))
    ? ";\\ "
    : ", ";
  const parts = Arr.map(values, (value) => texNumber(value, write));
  return `(${Arr.join(parts, separator)})`;
}
