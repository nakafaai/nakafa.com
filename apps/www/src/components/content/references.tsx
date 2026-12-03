import type { Reference } from "@repo/contents/content";
import { Array as Arr, Option } from "effect";
import { useTranslations } from "use-intl";
import { pageBodyVariants } from "@/components/shared/page/width";

const TERMINAL_PUNCTUATION = /[.!?]$/u;

/** Returns the URL when it is a valid absolute HTTP or HTTPS address. */
function readExternalUrl(url: string | undefined): Option.Option<string> {
  if (url === undefined) {
    return Option.none();
  }
  const trimmed = url.trim();
  if (!URL.canParse(trimmed)) {
    return Option.none();
  }
  const { protocol } = new URL(trimmed);
  return protocol === "https:" || protocol === "http:"
    ? Option.some(trimmed)
    : Option.none();
}

/** Joins non-empty bibliographic metadata parts for one reference entry. */
function formatReferenceMeta(reference: Reference): string {
  return Arr.join(
    Arr.filter(
      [reference.publication?.trim(), reference.details?.trim()],
      (part): part is string => part !== undefined && part !== ""
    ),
    ", "
  );
}

/** Formats the trailing punctuation and publication metadata after a reference title. */
function formatReferenceSuffix(title: string, meta: string): string {
  const titlePunctuated = TERMINAL_PUNCTUATION.test(title.trim());
  if (meta === "") {
    return titlePunctuated ? "" : ".";
  }
  const separator = titlePunctuated ? " " : ". ";
  const end = TERMINAL_PUNCTUATION.test(meta) ? "" : ".";
  return `${separator}${meta}${end}`;
}

/** One numbered bibliographic source in an article's visible references list. */
function ReferenceItem({ reference }: { readonly reference: Reference }) {
  const externalUrl = readExternalUrl(reference.url);
  const meta = formatReferenceMeta(reference);
  const suffix = formatReferenceSuffix(reference.title, meta);

  return (
    <li className="leading-relaxed text-pretty">
      <span>
        {reference.authors} ({reference.year}).{" "}
      </span>
      {Option.match(externalUrl, {
        onNone: () => (
          <span className="text-foreground font-medium">{reference.title}</span>
        ),
        onSome: (href) => (
          <a
            className="text-foreground font-medium underline-offset-4 hover:underline"
            href={href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {reference.title}
          </a>
        ),
      })}
      {suffix}
    </li>
  );
}

/**
 * Visible, crawlable bibliography rendered below an article body so readers
 * and search engines see the exact scholarly sources cited by the article
 * without opening a drawer.
 */
export function ContentReferences({
  references,
}: {
  readonly references: readonly Reference[];
}) {
  const tCommon = useTranslations("Common");

  if (Arr.isReadonlyArrayEmpty(references)) {
    return null;
  }

  return (
    <section
      aria-labelledby="article-references"
      className="mt-10 scroll-mt-28 border-t pt-8 [article:empty~&]:hidden"
      id="references"
    >
      <div className={pageBodyVariants()}>
        <h2
          className="text-lg font-medium tracking-tight"
          id="article-references"
        >
          {tCommon("references")}
        </h2>
        <ol className="text-muted-foreground mt-4 list-decimal space-y-3 ps-5 text-sm">
          {Arr.map(references, (reference) => (
            <ReferenceItem
              key={`${reference.title}:${reference.authors}:${reference.year}:${reference.url ?? ""}`}
              reference={reference}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
