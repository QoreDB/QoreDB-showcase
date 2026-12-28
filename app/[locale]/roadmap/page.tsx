import type { Metadata } from "next";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { PageTranslations } from "@/components/PageTranslations";
import { buildPageMetadata } from "@/lib/seo";
import { RoadmapPageClient } from "./roadmap-page-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await getTranslation(locale, "common");

  return buildPageMetadata({
    locale,
    pathname: "/roadmap",
    title: t("roadmap_page.title"),
    description: t("roadmap_page.subtitle"),
  });
}

export default async function RoadmapPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <PageTranslations locale={locale} keys={["roadmap_page"]}>
      <RoadmapPageClient />
    </PageTranslations>
  );
}
