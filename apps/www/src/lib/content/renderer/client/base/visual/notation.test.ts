import { describe, expect, it } from "@effect/vitest";
import { readFormula } from "@nakafa/aksara-contracts/math/formula/parse";
import { Result } from "effect";
import {
  notateFormula,
  notateSum,
  notateTuple,
  power,
  texNumber,
} from "@/lib/content/renderer/client/base/visual/notation";

const english = (value: number) => String(value);
const indonesian = (value: number) => String(value).replace(".", ",");

/** Writes one contract formula as KaTeX TeX for the visual footer. */
function formula(text: string) {
  return notateFormula(Result.getOrThrow(readFormula(text)), english);
}

describe("notateFormula", () => {
  it("drops redundant parentheses and emits clean KaTeX for arithmetic and fractions", () => {
    expect(formula("((3)^((-x)) + 1)")).toBe("3^{-x} + 1");
    expect(formula("(((1 / 2) * x) * ((1 / 2) * x))")).toBe(
      "\\frac{1}{2} x \\cdot \\frac{1}{2} x"
    );
    expect(formula("3 * (1 - x) * (1 - 0.5 * m)^2")).toBe(
      "3(1 - x)(1 - 0.5m)^{2}"
    );
    expect(formula("(x + 1)^2 - (x - 1)")).toBe("(x + 1)^{2} - (x - 1)");
    expect(formula("-x^2")).toBe("-x^{2}");
    expect(formula("(-x)^2")).toBe("(-x)^{2}");
    expect(formula("x / (2 * x)")).toBe("\\frac{x}{2x}");
    expect(formula("2 * 3")).toBe("2 \\cdot 3");
    expect(formula("2 * (1 / 3)")).toBe("2 \\cdot \\frac{1}{3}");
    expect(formula("x * (-2)")).toBe("x(-2)");
  });

  it("writes functions, roots, logarithms and constants as KaTeX commands", () => {
    expect(formula("2 * sin(pi * x)")).toBe("2 \\sin(\\pi x)");
    expect(formula("sqrt(x + 1) + sqrt(x)")).toBe("\\sqrt{x + 1} + \\sqrt{x}");
    expect(formula("abs(x - 2)")).toBe("|x - 2|");
    expect(formula("exp(-x)")).toBe("e^{-x}");
    expect(formula("log_2(x) + asin(x)")).toBe("\\log_{2}(x) + \\arcsin(x)");
    expect(formula("max(x, 1)")).toBe("\\max(x, 1)");
    expect(formula("cos(theta)")).toBe("\\cos(\\theta)");
    expect(formula("sign(x)")).toBe("\\operatorname{sgn}(x)");
    expect(formula("floor(x) + ceil(x / 2) + cbrt(x)")).toBe(
      "\\lfloor x \\rfloor + \\lceil \\frac{x}{2} \\rceil + \\sqrt[3]{x}"
    );
  });

  it("protects locale decimal commas inside KaTeX braces", () => {
    expect(
      notateFormula(Result.getOrThrow(readFormula("0.5 * x")), indonesian)
    ).toBe("0{,}5x");
    expect(texNumber(-0.5, (n) => String(n).replace("-", "\u2212"))).toBe(
      "-0.5"
    );
  });
});

describe("notateSum", () => {
  it("skips zero terms, hides a coefficient of one and signs the rest", () => {
    expect(
      notateSum(
        [
          { coefficient: 2, variable: power("x", 2, english) },
          { coefficient: -1, variable: power("x", 1, english) },
          { coefficient: 0, variable: "" },
        ],
        english
      )
    ).toBe("2x^{2} - x");
    expect(notateSum([{ coefficient: -3, variable: "" }], english)).toBe("-3");
    expect(notateSum([{ coefficient: 0, variable: "" }], english)).toBe("0");
  });
});

describe("notateTuple", () => {
  it("separates coordinates with commas, or semicolons beside decimal commas", () => {
    expect(notateTuple([2, -3], english)).toBe("(2, -3)");
    expect(notateTuple([2.5, 1e-12], indonesian)).toBe("(2{,}5;\\ 0)");
  });
});
