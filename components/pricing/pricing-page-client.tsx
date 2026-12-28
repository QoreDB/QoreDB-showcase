"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Footer } from "@/components/landing/footer";
import { Header } from "@/components/landing/header";
import { PlanCard } from "@/components/pricing/plan-card";
import { PlanDetails } from "@/components/pricing/plan-details";
import { PricingComparison } from "@/components/pricing/pricing-comparison";
import { TeamSetup } from "@/components/pricing/team-setup";
import { TeamWaitlistForm } from "@/components/pricing/team-waitlist-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getContactMailtoHref } from "@/lib/contact";

type PricingPageClientProps = {
  locale: string;
  initialProStripePrice: string | null;
  initialTeamSeatPrice: string | null;
  teamMinSeats: number;
};

export default function PricingPageClient({
  locale,
  initialProStripePrice,
  initialTeamSeatPrice,
  teamMinSeats,
}: PricingPageClientProps) {
  const { t } = useTranslation();
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Team est « disponible » dès que son prix Stripe est chargé ; sinon on
  // retombe sur le formulaire de liste d'attente.
  const teamAvailable = initialTeamSeatPrice != null;

  const startCheckout = async () => {
    setCheckoutError(null);
    setLoadingCheckout(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error ?? "Checkout unavailable");
      }
      window.location.href = data.url;
    } catch (error) {
      console.error(error);
      setCheckoutError(t("pricing_page.checkout_error"));
    } finally {
      setLoadingCheckout(false);
    }
  };

  const highlights = (plan: "core" | "pro" | "team") =>
    t(`pricing_page.${plan}.highlights`, { returnObjects: true }) as string[];
  const teamHref = teamAvailable ? `/${locale}/pricing/team` : undefined;
  const enterpriseFeatures = [
    "everything_team",
    "sso",
    "managed_ai",
    "custom_contract",
  ].map((key) => t(`pricing_page.enterprise.features.${key}`));

  const faqItems = [
    "open_core_why",
    "data_sent",
    "lifetime_updates",
    "try_pro",
    "team_sharing",
    "pro_source_code",
  ].map((key) => ({
    question: t(`pricing_page.faq.${key}.question`),
    answer: t(`pricing_page.faq.${key}.answer`),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-(--q-bg-0) text-(--q-text-0)">
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="q-container flex-1 pt-24 pb-16 lg:pt-28"
      >
        <section className="">
          <div className="max-w-4xl">
            <h1 className="font-heading text-3xl leading-[1.1] sm:text-4xl lg:text-5xl font-semibold tracking-[-0.035em]">
              {t("pricing_page.title")}
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-(--q-text-1)">
              {t("pricing_page.subtitle")}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div className="h-full">
              <PlanCard
                title={t("pricing_page.core.title")}
                description={t("pricing_page.core.description")}
                price={t("pricing_page.core.price")}
                priceNote={t("pricing_page.core.billing")}
                highlights={highlights("core")}
                ctaLabel={t("pricing_page.core.cta")}
                href={`/${locale}/download`}
                highlighted
              />
            </div>

            <div className="h-full">
              <PlanCard
                title={t("pricing_page.pro.title")}
                description={t("pricing_page.pro.description")}
                price={initialProStripePrice ?? t("pricing_page.pro.price")}
                priceNote={t("pricing_page.pro.billing")}
                inherits={t("pricing_page.pro.features.everything_core")}
                highlights={highlights("pro")}
                ctaLabel={t("pricing_page.pro.cta")}
                onClick={startCheckout}
                loading={loadingCheckout}
                footerNote={
                  <div className="text-center text-xs text-(--q-text-2)">
                    {checkoutError && (
                      <p role="alert" className="text-sm text-(--q-error) mb-1">
                        {checkoutError}
                      </p>
                    )}
                    <span>{t("pricing_page.pro.individual_use")}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <a
                      href={getContactMailtoHref()}
                      className="inline-flex items-center py-1 underline underline-offset-4 hover:text-(--q-accent)"
                    >
                      {t("pricing_page.pro.student_note")}
                    </a>
                  </div>
                }
              />
            </div>

            <div className="h-full">
              <PlanCard
                title={t("pricing_page.team.title")}
                description={t("pricing_page.team.description")}
                price={
                  teamAvailable && initialTeamSeatPrice
                    ? t("pricing_page.team.from_price", {
                        price: initialTeamSeatPrice,
                      })
                    : t("pricing_page.team.price")
                }
                priceNote={`${t("pricing_page.team.per_seat_note")} · ${t("pricing_page.team.min_seats_note", { min: teamMinSeats })}`}
                inherits={t("pricing_page.team.features.everything_pro")}
                highlights={highlights("team")}
                ctaLabel={
                  teamAvailable
                    ? t("pricing_page.team.discover_cta")
                    : t("pricing_page.team.cta")
                }
                href={teamHref}
                customCta={teamAvailable ? undefined : <TeamWaitlistForm />}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-5 rounded-lg border border-(--q-border) p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-heading text-xl font-semibold tracking-tight">
                {t("pricing_page.enterprise.title")}
              </h2>
              <p className="mt-1.5 text-sm text-(--q-text-1)">
                {enterpriseFeatures.join(" · ")}
              </p>
            </div>
            <a
              href={getContactMailtoHref()}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-(--q-border) px-5 text-sm font-semibold transition hover:border-(--q-accent)/40"
            >
              {t("pricing_page.enterprise.cta")}
            </a>
          </div>

          <PlanDetails />
        </section>

        <TeamSetup href={teamHref} />

        <PricingComparison qoredbPrice={initialProStripePrice ?? null} />

        <section className="max-w-4xl mx-auto mt-20">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight mb-8">
            {t("pricing_page.faq_title")}
          </h2>
          <Accordion type="single" className="space-y-2">
            {faqItems.map((item) => (
              <AccordionItem key={item.question} value={item.question}>
                <AccordionTrigger className="px-6 py-5 [&>div]:text-base">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-5 text-[15px]">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>
      <Footer />
    </div>
  );
}
