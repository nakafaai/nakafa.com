import type {
  ContentTreeElement,
  ContentTreeProps,
  ContentTreeValue,
} from "@nakafa/aksara-contracts/tree";
import { drawMath } from "@repo/design-system/lib/markdown/draw";
import type { MathFont } from "@repo/design-system/lib/markdown/fonts";
import {
  MATH_FONT_FILES,
  readMathFonts,
} from "@repo/design-system/lib/markdown/fonts";
import { baseComponentNames } from "@repo/design-system/lib/markdown/names";
import { Array as Arr, MutableHashSet, Predicate, Record as Rec } from "effect";

/** Every KaTeX face that `MathFontPreload` can load, in deterministic order. */
const ALL_MATH_FONTS: readonly MathFont[] = Rec.keys(MATH_FONT_FILES);

/** Checks whether one tree value is a list of nested values. */
function isList(value: ContentTreeValue): value is readonly ContentTreeValue[] {
  return Arr.isArray(value);
}

/** Checks whether one non-list tree value is a nested element node. */
function isElement(value: ContentTreeValue): value is ContentTreeElement {
  return Predicate.isObject(value) && Predicate.hasProperty(value, "$node");
}

/** Checks whether one non-list tree value is a plain props record. */
function isRecord(value: ContentTreeValue): value is ContentTreeProps {
  return Predicate.isObject(value);
}

/** Reads the TeX source of one `BlockMath` or `InlineMath` element, from `math` or text children. */
function readFormulaTex(element: ContentTreeElement): string | undefined {
  const mathProp = element.props.math;
  if (Predicate.isString(mathProp)) {
    return mathProp;
  }
  const text = Arr.join(Arr.filter(element.children, Predicate.isString), "");
  return text === "" ? undefined : text;
}

/** Collects KaTeX faces from any nested elements inside a prop value. */
function visitValue(
  value: ContentTreeValue,
  seenFormulas: MutableHashSet.MutableHashSet<string>,
  usedFonts: MutableHashSet.MutableHashSet<MathFont>
): void {
  if (MutableHashSet.size(usedFonts) === ALL_MATH_FONTS.length) {
    return;
  }
  if (isList(value)) {
    for (const item of value) {
      visitValue(item, seenFormulas, usedFonts);
    }
    return;
  }
  if (isElement(value)) {
    visitElement(value, seenFormulas, usedFonts);
    return;
  }
  if (isRecord(value)) {
    for (const item of Rec.values(value)) {
      visitValue(item, seenFormulas, usedFonts);
    }
  }
}

/** Collects KaTeX faces from one element, its props, and its children. */
function visitElement(
  element: ContentTreeElement,
  seenFormulas: MutableHashSet.MutableHashSet<string>,
  usedFonts: MutableHashSet.MutableHashSet<MathFont>
): void {
  if (MutableHashSet.size(usedFonts) === ALL_MATH_FONTS.length) {
    return;
  }
  const isBlock = element.name === baseComponentNames.blockMath;
  const isInline = element.name === baseComponentNames.inlineMath;
  if (isBlock || isInline) {
    const tex = readFormulaTex(element);
    if (tex !== undefined) {
      const key = `${isBlock ? "b" : "i"}:${tex}`;
      if (!MutableHashSet.has(seenFormulas, key)) {
        MutableHashSet.add(seenFormulas, key);
        for (const font of readMathFonts(drawMath(tex, isBlock))) {
          MutableHashSet.add(usedFonts, font);
        }
      }
    }
    return;
  }
  for (const prop of Rec.values(element.props)) {
    visitValue(prop, seenFormulas, usedFonts);
  }
  for (const child of element.children) {
    if (!Predicate.isString(child)) {
      visitElement(child, seenFormulas, usedFonts);
    }
  }
}

/**
 * Collects every unique KaTeX font face drawn by formulas anywhere in a signed
 * content tree (both body children and nested prop elements). Emitting one
 * `MathFontPreload` per rendered body instead of one per formula trims hundreds
 * of duplicate client component elements from the RSC payload on math-heavy
 * lessons while preloading and settling the exact same font faces.
 */
export function readContentMathFonts(
  tree: ContentTreeElement
): readonly MathFont[] {
  const seenFormulas = MutableHashSet.empty<string>();
  const usedFonts = MutableHashSet.empty<MathFont>();
  visitElement(tree, seenFormulas, usedFonts);
  return Arr.filter(ALL_MATH_FONTS, (font) =>
    MutableHashSet.has(usedFonts, font)
  );
}
