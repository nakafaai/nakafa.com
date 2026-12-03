import type { ReactNode } from "react";

/** One labelled reading of a lesson visual: a term and its value. */
function VisualFact({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex max-w-full grow basis-[calc(50%-0.75rem)] flex-col gap-1">
      <dt className="text-muted-foreground w-max max-w-full text-sm">
        {label}
      </dt>
      <dd className="text-foreground min-w-0 wrap-break-word">{value}</dd>
    </div>
  );
}

/** A reading whose value uses tabular numerals, so digits keep their width. */
function VisualFactTabular({
  label,
  value,
}: {
  label: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex max-w-full grow basis-[calc(50%-0.75rem)] flex-col gap-1">
      <dt className="text-muted-foreground w-max max-w-full text-sm">
        {label}
      </dt>
      <dd className="text-foreground min-w-0 wrap-break-word tabular-nums">
        {value}
      </dd>
    </div>
  );
}

/** A tabular reading whose label may start with a color dot. */
function VisualFactIndicator({
  indicatorColor,
  label,
  value,
}: {
  indicatorColor?: string | undefined;
  label: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex max-w-full grow basis-[calc(50%-0.75rem)] flex-col gap-1">
      <dt className="text-muted-foreground flex w-max max-w-full items-start gap-2 text-sm">
        {indicatorColor ? (
          <span
            aria-hidden="true"
            className="mt-1.5 size-2 shrink-0 rounded-full"
            style={{ backgroundColor: indicatorColor }}
          />
        ) : null}
        {label}
      </dt>
      <dd className="text-foreground min-w-0 wrap-break-word tabular-nums">
        {value}
      </dd>
    </div>
  );
}

export { VisualFact, VisualFactIndicator, VisualFactTabular };
