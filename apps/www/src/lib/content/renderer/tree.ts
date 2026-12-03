import type { ContentKey } from "@nakafa/aksara-contracts/ids";
import type { ArtifactLocale } from "@nakafa/aksara-contracts/locale";
import type { RendererDomain } from "@nakafa/aksara-contracts/renderer/domain";
import type {
  ContentTreeChild,
  ContentTreeElement,
  ContentTreeProps,
  ContentTreeValue,
} from "@nakafa/aksara-contracts/tree";
import { contentTreeComponentNames } from "@nakafa/aksara-contracts/tree";
import { headingIdOf } from "@repo/contents/toc";
import { baseComponentNames } from "@repo/design-system/lib/markdown/names";
import { mathTailVariants } from "@repo/design-system/lib/prose";
import type { MDXComponents } from "@repo/design-system/types/markdown";
import {
  Array as Arr,
  Effect,
  HashSet,
  Option,
  Predicate,
  Record as Rec,
} from "effect";
import type { ReactElement, ReactNode } from "react";
import { createElement, Fragment } from "react";
import { splitTouching } from "@/lib/content/renderer/glue";
import { takesLocale } from "@/lib/content/renderer/locale";
import { inPropType } from "@/lib/content/renderer/prop";
import { RendererImplementationMissing } from "@/lib/content/renderer/selection";

/** The element that renders its children without an element of its own. */
const FRAGMENT = "fragment";

/**
 * Top-level visual card props that always render inside `VisualCardHeader`
 * during SSR and hydrate in place. Keeping them out of `IN_PROP` avoids
 * serializing KaTeX HTML markup into the RSC payload for visual titles and
 * descriptions. `Mermaid` also renders its title and description inside a
 * client-mounted dialog on click, so its props stay in `IN_PROP`.
 */
const HYDRATED_FIGURE_PROPS = HashSet.make("title", "description");

/** Whether one top-level prop of an element hydrates from server-drawn HTML in place. */
function isHydratedProp(elementName: string, propName: string): boolean {
  return (
    elementName !== baseComponentNames.mermaid &&
    HashSet.has(HYDRATED_FIGURE_PROPS, propName)
  );
}

/** Checks whether one tree value is an element rather than JSON data or a list. */
function isElement(value: ContentTreeValue): value is ContentTreeElement {
  return (
    Predicate.isObject(value) &&
    !Arr.isArray(value) &&
    Predicate.hasProperty(value, "$node")
  );
}

/** Checks whether one tree value is a list of tree values. */
function isList(value: ContentTreeValue): value is readonly ContentTreeValue[] {
  return Arr.isArray(value);
}

/** Checks whether one tree value is a plain props object, never an element or a list. */
function isRecord(value: ContentTreeValue): value is ContentTreeProps {
  return Predicate.isObject(value) && !Arr.isArray(value);
}

/** Checks whether one child of an element is an inline formula. */
function isInlineMath(child: ContentTreeChild) {
  return (
    typeof child !== "string" && child.name === baseComponentNames.inlineMath
  );
}

/**
 * Renders the children of one element in order, each element through `render`.
 * An inline formula and the text that touches it after it, such as its full
 * stop (`splitTouching`), render as one unit that a line never breaks inside
 * (`mathTailVariants`), and the rest of that text follows the unit. The
 * authored text stays as it was written: only where a line may break changes.
 */
function renderChildren(
  children: readonly ContentTreeChild[],
  render: (element: ContentTreeElement) => ReactElement
): ReactNode[] {
  return Arr.flatMap(children, (child, index): ReactNode[] => {
    if (typeof child === "string") {
      if (!Option.exists(Arr.get(children, index - 1), isInlineMath)) {
        return [child];
      }
      const { rest } = splitTouching(child);
      return rest === "" ? [] : [rest];
    }
    const touching = isInlineMath(child)
      ? Arr.get(children, index + 1).pipe(
          Option.filter(Predicate.isString),
          Option.map((text) => splitTouching(text).touching),
          Option.getOrElse(() => "")
        )
      : "";
    return touching === ""
      ? [render(child)]
      : [
          createElement(
            "span",
            { className: mathTailVariants() },
            render(child),
            touching
          ),
        ];
  });
}

/**
 * Renders one prop value: nested elements become React elements, JSON data passes
 * through. Props that may mount only in the browser render with `IN_PROP`, while
 * server-hydrated header props stay in normal hydration mode.
 */
function renderValue(
  value: ContentTreeValue,
  components: MDXComponents,
  locale: ArtifactLocale,
  inProp: boolean
): unknown {
  if (isElement(value)) {
    return renderElement(value, components, locale, inProp);
  }
  if (isList(value)) {
    return Arr.map(value, (item) =>
      renderValue(item, components, locale, inProp)
    );
  }
  if (isRecord(value)) {
    return Rec.map(value, (item) =>
      renderValue(item, components, locale, inProp)
    );
  }
  return value;
}

/**
 * Renders one element with the component map. An intrinsic tag resolves through
 * the same map and stays the literal tag when the map has no entry for it, so
 * `br` is never mapped. A component marked with `TAKES_LOCALE` also gets the
 * artifact's locale. A heading gets the id the page's outline links to
 * (`headingIdOf`), so the two come from one source. An element inside another
 * element's prop, and everything under it, draws with the component its renderer
 * marks for a prop (`IN_PROP`): a prop such as a scene's label can mount where the
 * server never renders it.
 */
function renderElement(
  element: ContentTreeElement,
  components: MDXComponents,
  locale: ArtifactLocale,
  inProp: boolean
): ReactElement {
  const named =
    element.name === FRAGMENT
      ? Fragment
      : (components[element.name] ?? element.name);
  const type = inProp ? inPropType(named) : named;
  const rendered = Rec.map(element.props, (value, key) =>
    renderValue(
      value,
      components,
      locale,
      inProp || !isHydratedProp(element.name, key)
    )
  );
  const props = Option.match(headingIdOf(element), {
    onNone: () => rendered,
    onSome: (id) => Rec.set(rendered, "id", id),
  });
  const children = renderChildren(element.children, (child) =>
    renderElement(child, components, locale, inProp)
  );
  return createElement(
    type,
    takesLocale(type) ? { ...props, locale } : props,
    ...children
  );
}

/**
 * Renders the signed content tree with the resolved component map, as the blocks
 * of its root fragment in order: text stays text, and every element becomes a
 * React element. A page can then set its own parts between the blocks, such as
 * an ad frame between two sections. Nothing is evaluated: every node is data the
 * verifier already authenticated. A component the tree names without an
 * implementation fails as the renderer's missing-implementation error before any
 * element is created.
 */
export const renderContentTree = Effect.fn("NakafaContent.renderContentTree")(
  function* (
    components: MDXComponents,
    contentKey: ContentKey,
    rendererDomain: RendererDomain,
    tree: ContentTreeElement,
    locale: ArtifactLocale
  ) {
    for (const componentName of contentTreeComponentNames(tree)) {
      if (components[componentName] === undefined) {
        return yield* new RendererImplementationMissing({
          componentName,
          contentKey,
          rendererDomain,
        });
      }
    }
    return renderChildren(tree.children, (child) =>
      renderElement(child, components, locale, false)
    );
  }
);
