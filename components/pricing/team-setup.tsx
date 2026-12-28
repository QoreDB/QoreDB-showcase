"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

type Step = { num: string; title: string; body: string };

export function TeamSetup({ href }: { href?: string }) {
  const { t } = useTranslation();
  const steps = t("pricing_page.team.landing.steps", {
    returnObjects: true,
  }) as Step[];

  return (
    <section className="mt-20" aria-labelledby="team-setup-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2
            id="team-setup-title"
            className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight"
          >
            {t("pricing_page.team.setup_title")}
          </h2>
          <p className="mt-3 text-(--q-text-1)">
            {t("pricing_page.team.setup_subtitle")}
          </p>
        </div>
        {href ? (
          <Link
            href={href}
            className="text-sm font-semibold text-(--q-accent) underline underline-offset-4"
          >
            {t("pricing_page.team.discover_cta")}
          </Link>
        ) : null}
      </div>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.num}
            className="rounded-lg border border-(--q-border) bg-(--q-bg-1) p-6"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-(--q-accent)/10 text-sm font-semibold text-(--q-accent)">
              {index + 1}
            </span>
            <h3 className="mt-4 text-base font-semibold text-(--q-text-0)">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-(--q-text-1)">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
