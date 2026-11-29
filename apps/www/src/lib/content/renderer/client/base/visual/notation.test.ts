import { describe, expect, it } from "@effect/vitest";
import { readFormula } from "@nakafa/aksara-contracts/math/formula/parse";
import { Array as Arr, Result, Schema } from "effect";
import type { Notation } from "@/lib/content/renderer/client/base/visual/notation";
import {
  NotationSchema,
  notateFormula,
  notateSum,
  notateTuple,
  power,
} from "@/lib/content/renderer/client/base/visual/notation";

/** Writes runs as one string, a power as `^{...}` and a base as `_{...}`, so a test reads the shape. */
function flat(runs: readonly Notation[]): string {
  return Arr.join(
    Arr.map(runs, (run) => {
      if (run.kind === "sup") {
        return `^{${flat(run.runs)}}`;
      }
      return run.kind === "sub" ? `_{${flat(run.runs)}}` : run.text;
    }),
    ""
  );
}

const english = (value: number) => String(value);
const indonesian = (value: number) => String(value).replace(".", ",");

/** Writes one contract formula as the footer shows it. */
function formula(text: string) {
  return flat(notateFormula(Result.getOrThrow(readFormula(text)), english));
}

describe("notateFormula", () => {
  it("drops the parentheses a compiled formula carries and keeps the ones precedence needs", () => {
    expect(formula("((3)^((-x)) + 1)")).toBe("3^{−x} + 1");
    expect(formula("(((1 / 2) * x) * ((1 / 2) * x))")).toBe("(1/2)x(1/2)x");
    expect(formula("3 * (1 - x) * (1 - 0.5 * m)^2")).toBe(
      "3(1 − x)(1 − 0.5m)^{2}"
    );
    expect(formula("(x + 1)^2 - (x - 1)")).toBe("(x + 1)^{2} − (x − 1)");
    expect(formula("-x^2")).toBe("−x^{2}");
    expect(formula("(-x)^2")).toBe("(−x)^{2}");
    expect(formula("x / (2 * x)")).toBe("x/(2x)");
    expect(formula("2 * 3")).toBe("2·3");
    expect(formula("x * (-2)")).toBe("x(−2)");
  });

  it("writes functions, roots, logarithms and constants as a textbook does", () => {
    expect(formula("2 * sin(pi * x)")).toBe("2 sin(πx)");
    expect(formula("sqrt(x + 1) + sqrt(x)")).toBe("√(x + 1) + √x");
    expect(formula("abs(x - 2)")).toBe("|x − 2|");
    expect(formula("exp(-x)")).toBe("e^{−x}");
    expect(formula("log_2(x) + asin(x)")).toBe("log_{2}(x) + arcsin(x)");
    expect(formula("max(x, 1)")).toBe("max(x, 1)");
    expect(formula("cos(theta)")).toBe("cos(θ)");
    expect(formula("floor(x) + ceil(x / 2) + cbrt(x)")).toBe(
      "⌊x⌋ + ⌈x/2⌉ + ∛x"
    );
  });

  it("writes each number in the reader's locale", () => {
    expect(
      flat(notateFormula(Result.getOrThrow(readFormula("0.5 * x")), indonesian))
    ).toBe("0,5x");
  });
});

describe("NotationSchema", () => {
  it("accepts nested raised and lowered runs", () => {
    expect(
      Schema.is(NotationSchema)({
        kind: "sup",
        runs: [{ kind: "sub", runs: [{ kind: "name", text: "x" }] }],
      })
    ).toBe(true);
  });
});

describe("notateSum", () => {
  it("skips zero terms, hides a coefficient of one and signs the rest", () => {
    expect(
      flat(
        notateSum(
          [
            { coefficient: 2, variable: power("x", 2, english) },
            { coefficient: -1, variable: power("x", 1, english) },
            { coefficient: 0, variable: [] },
          ],
          english
        )
      )
    ).toBe("2x^{2} − x");
    expect(flat(notateSum([{ coefficient: -3, variable: [] }], english))).toBe(
      "−3"
    );
    expect(flat(notateSum([{ coefficient: 0, variable: [] }], english))).toBe(
      "0"
    );
  });
});

describe("notateTuple", () => {
  it("separates coordinates with commas, or semicolons beside decimal commas", () => {
    expect(flat(notateTuple([2, -3], english))).toBe("(2, −3)");
    expect(flat(notateTuple([2.5, 1e-12], indonesian))).toBe("(2,5; 0)");
  });
});
