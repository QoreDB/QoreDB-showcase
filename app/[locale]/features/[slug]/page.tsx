import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { JsonLd } from "@/components/JsonLd";
import { ProductFilms } from "@/components/landing/product-films";
import { PageTranslations } from "@/components/PageTranslations";
import { FEATURE_SLUGS, getFeaturePage } from "@/lib/features";
import { SUPPORTED_LOCALES } from "@/lib/locale";
import { buildPageMetadata, getAbsoluteUrl } from "@/lib/seo";
import { FeaturePageClient } from "./feature-page-client";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    FEATURE_SLUGS.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const { t } = await getTranslation(locale, "common");

  const feature = getFeaturePage(slug);
  if (!feature) {
    return buildPageMetadata({
      locale,
      pathname: `/features/${slug}`,
      title: t("features_common.not_found_title"),
      description: t("features_common.not_found_subtitle"),
      noIndex: true,
    });
  }

  return buildPageMetadata({
    locale,
    pathname: `/features/${slug}`,
    title: t(`features_pages.${slug}.meta_title`),
    description: t(`features_pages.${slug}.subtitle`),
    imagePath: feature.image ? `/og/features/${slug}.jpg` : undefined,
    imageAlt: t(`features_pages.${slug}.title`),
  });
}

export default async function FeaturePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  const feature = getFeaturePage(slug);
  if (!feature) {
    notFound();
  }

  const { t } = await getTranslation(locale, "common");
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("features_index.title"),
        item: getAbsoluteUrl(`/${locale}/features`),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t(`features_pages.${slug}.title`),
        item: getAbsoluteUrl(`/${locale}/features/${slug}`),
      },
    ],
  };

  return (
    <PageTranslations
      locale={locale}
      keys={["features_common", `features_pages.${slug}`]}
    >
      <JsonLd id={`feature-jsonld-${locale}-${slug}`} data={breadcrumbData} />
      <FeaturePageClient
        slug={slug}
        film={
          feature.film ? (
            <ProductFilms locale={locale} films={[feature.film]} />
          ) : undefined
        }
      />
    </PageTranslations>
  );
}
