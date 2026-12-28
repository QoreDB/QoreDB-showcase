export type ConnectionFact = { label: string; value: string; mono?: boolean };

export function ConnectionCard({
  title,
  facts,
}: {
  title: string;
  facts: ConnectionFact[];
}) {
  return (
    <section
      aria-labelledby="connection-title"
      className="min-w-0 rounded-xl bg-(--q-bg-1) px-6 pt-5 pb-2 shadow-[0_0_0_1px_var(--q-border),0_30px_60px_-30px_color-mix(in_srgb,var(--q-accent)_45%,#000)]"
    >
      <h2
        id="connection-title"
        className="pb-4 text-lg font-semibold text-(--q-text-0)"
      >
        {title}
      </h2>
      <dl className="divide-y divide-(--q-border) border-t border-(--q-border)">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="grid gap-1 py-3.5 text-sm sm:grid-cols-[8.5rem_1fr] sm:gap-4"
          >
            <dt className="text-(--q-text-2)">{fact.label}</dt>
            <dd
              className={`wrap-anywhere text-(--q-text-0) ${
                fact.mono ? "font-mono text-[13px]" : ""
              }`}
            >
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
