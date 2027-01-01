import type { ReactNode } from "react";

/**
 * The body of an Aksara-authored marketing page: its plain MDX in Nakafa's
 * reading column, drawn by the same design-system headings, paragraphs, lists,
 * and tables as every lesson and article. The page is a size container, so a
 * live product showcase can span its full width (`ProductShowcase`).
 */
export function MarketingPageBody({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <article className="mx-auto w-full max-w-3xl px-6 pb-16 wrap-anywhere">
        {children}
      </article>
    </div>
  );
}
