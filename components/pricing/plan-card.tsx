import { Check, Loader2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type PlanCardProps = {
  title: string;
  description: string;
  price: string;
  priceNote: string;
  inherits?: string;
  highlights: string[];
  ctaLabel: string;
  onClick?: () => void;
  href?: string;
  highlighted?: boolean;
  loading?: boolean;
  footerNote?: ReactNode;
  customCta?: ReactNode;
};

export function PlanCard({
  title,
  description,
  price,
  priceNote,
  inherits,
  highlights,
  ctaLabel,
  onClick,
  href,
  highlighted,
  loading,
  footerNote,
  customCta,
}: PlanCardProps) {
  const ctaClass = `inline-flex w-full items-center justify-center rounded-md min-h-11 px-4 py-2.5 text-sm font-semibold transition ${
    highlighted
      ? "bg-(--q-action) text-(--q-on-action) hover:bg-(--q-action-hover)"
      : "border border-(--q-border) hover:border-(--q-accent)/40"
  }`;

  return (
    <div
      className={`rounded-lg border p-6 h-full flex flex-col ${
        highlighted
          ? "border-(--q-accent) bg-(--q-bg-1)"
          : "border-(--q-border) bg-(--q-bg-0)"
      }`}
    >
      <h2 className="font-heading text-2xl font-semibold tracking-tight text-(--q-text-0)">
        {title}
      </h2>
      <p className="mt-1.5 text-sm leading-5 text-(--q-text-1) md:min-h-10">
        {description}
      </p>
      <p className="mt-5 font-heading text-4xl font-semibold tracking-tight text-(--q-text-0)">
        {price}
      </p>
      <p className="mt-1 mb-5 text-sm text-(--q-text-1)">{priceNote}</p>

      {customCta ??
        (href ? (
          <Link href={href} className={ctaClass}>
            {ctaLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onClick}
            disabled={loading}
            aria-busy={loading}
            className={`${ctaClass} disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {loading && (
              <Loader2
                aria-hidden="true"
                className="h-4 w-4 animate-spin mr-2"
              />
            )}
            {ctaLabel}
          </button>
        ))}
      {footerNote ? <div className="mt-2">{footerNote}</div> : null}

      <div className="mt-6 border-t border-(--q-border) pt-5">
        {inherits ? (
          <p className="mb-3 text-sm font-semibold text-(--q-text-0)">
            {inherits}
          </p>
        ) : null}
        <ul className="space-y-2.5">
          {highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex items-start gap-2.5 text-sm leading-5 text-(--q-text-1)"
            >
              <Check
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-(--q-accent)"
              />
              {highlight}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
