import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { getProductLinks, type ProductLink } from "@/lib/blog-topics";
import { getCompetitor } from "@/lib/compare";
import { getDatabase } from "@/lib/databases";
import { findPageWithFallback } from "@/lib/docs/tree";
import { DEFAULT_DOCS_LOCALE, isDocsLocale } from "@/lib/docs/types";
import type { PostDocument } from "@/types/posts";

export type ResolvedProductLink = {
  kind: ProductLink["kind"];
  href: string;
  title: string;
  description: string;
};

export async function resolveProductLinks(
  post: PostDocument,
  category: string | undefined,
  locale: string,
): Promise<ResolvedProductLink[]> {
  const [{ t }, { t: tDatabases }, { t: tCompare }] = await Promise.all([
    getTranslation(locale, "common"),
    getTranslation(locale, "databases"),
    getTranslation(locale, "compare"),
  ]);
  const docsLocale = isDocsLocale(locale) ? locale : DEFAULT_DOCS_LOCALE;

  return getProductLinks(post, category).flatMap((link) => {
    switch (link.kind) {
      case "database": {
        const database = getDatabase(link.slug);
        if (!database) return [];
        return {
          kind: link.kind,
          href: `/${locale}/databases/${link.slug}`,
          title: tDatabases("page.title", { name: database.name }),
          description: tDatabases(`databases.${link.slug}.description`),
        };
      }
      case "feature":
        return {
          kind: link.kind,
          href: `/${locale}/features/${link.slug}`,
          title: t(`features_pages.${link.slug}.title`),
          description: t(`features_pages.${link.slug}.teaser`),
        };
      case "compare": {
        const competitor = getCompetitor(link.slug);
        if (!competitor) return [];
        return {
          kind: link.kind,
          href: `/${locale}/compare/${link.slug}`,
          title: tCompare("page.title", { name: competitor.name }),
          description: tCompare(`competitors.${link.slug}.description`),
        };
      }
      case "doc": {
        const { page } = findPageWithFallback(docsLocale, link.slug.split("/"));
        if (!page) return [];
        return {
          kind: link.kind,
          href: `/${docsLocale}/docs/${link.slug}`,
          title: page.frontmatter.title,
          description: page.frontmatter.description,
        };
      }
      default:
        return [];
    }
  });
}
