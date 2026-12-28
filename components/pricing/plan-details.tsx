"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  CORE_FEATURES,
  PRO_FEATURES,
  splitFeatureLabel,
  TEAM_FEATURES,
} from "@/lib/pricing-features";

const PLANS = [
  { key: "core", features: CORE_FEATURES },
  { key: "pro", features: PRO_FEATURES },
  { key: "team", features: TEAM_FEATURES },
];

export function PlanDetails() {
  const { t } = useTranslation();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const revealTarget = () => {
      const details = detailsRef.current;
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!details || !target || !details.contains(target)) return;
      details.open = true;
      target.scrollIntoView({ block: "center" });
    };
    revealTarget();
    window.addEventListener("hashchange", revealTarget);
    return () => window.removeEventListener("hashchange", revealTarget);
  }, []);

  return (
    <details
      ref={detailsRef}
      className="group mt-6 rounded-lg border border-(--q-border)"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-semibold text-(--q-text-0) [&::-webkit-details-marker]:hidden">
        {t("pricing_page.details_title")}
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-(--q-text-1) transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="grid gap-10 border-t border-(--q-border) px-6 py-7 md:grid-cols-2 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <section key={plan.key} aria-labelledby={`details-${plan.key}`}>
            <h3
              id={`details-${plan.key}`}
              className="mb-4 font-heading text-lg font-semibold text-(--q-text-0)"
            >
              {t(`pricing_page.${plan.key}.title`)}
            </h3>
            <ul className="space-y-3">
              {plan.features.map(({ key, id }) => {
                const { name, detail } = splitFeatureLabel(
                  t(`pricing_page.${plan.key}.features.${key}`),
                );
                return (
                  <li
                    key={id}
                    id={id}
                    className="rounded-md text-sm leading-5 target:bg-(--q-accent)/10 target:outline-6 target:outline-(--q-accent)/10"
                  >
                    <span className="text-(--q-text-0)">{name}</span>
                    {detail ? (
                      <span className="block text-[13px] text-(--q-text-1)">
                        {detail}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}
