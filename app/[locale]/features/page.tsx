import type { Metadata } from "next";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { PageTranslations } from "@/components/PageTranslations";
import { FEATURE_SLUGS } from "@/lib/features";
import { buildPageMetadata } from "@/lib/seo";
import { FeaturesIndexClient } from "./features-index-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await getTranslation(locale, "common");

  return buildPageMetadata({
    locale,
    pathname: "/features",
    title: t("features_index.title"),
    description: t("features_index.subtitle"),
  });
}

export default async function FeaturesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <PageTranslations
      locale={locale}
      keys={[
        "features_common",
        "features_index",
        ...FEATURE_SLUGS.flatMap((slug) => [
          `features_pages.${slug}.title`,
          `features_pages.${slug}.teaser`,
        ]),
      ]}
    >
      <FeaturesIndexClient />
    </PageTranslations>
  );
}
