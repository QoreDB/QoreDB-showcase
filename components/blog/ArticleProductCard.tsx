import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { Button } from "@/components/ui/button";
import type { ResolvedProductLink } from "@/lib/blog-product-links";

export async function ArticleProductCard({
  links,
  locale,
}: {
  links: ResolvedProductLink[];
  locale: string;
}) {
  const { t } = await getTranslation(locale, "common");

  return (
    <aside
      aria-label={t("blog_post.product.title")}
      className="not-prose my-12 rounded-xl border border-(--q-border) bg-(--q-bg-1) p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-heading text-lg font-bold text-(--q-text-0)">
            {t("blog_post.product.title")}
          </p>
          <p className="mt-1 text-sm leading-6 text-(--q-text-1)">
            {t("blog_post.product.body")}
          </p>
        </div>
        <Button asChild>
          <Link href={`/${locale}/download`}>
            {t("blog_post.product.download")}
          </Link>
        </Button>
      </div>
      {links.length > 0 && (
        <ul className="mt-5 divide-y divide-(--q-border) border-t border-(--q-border)">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={false}
                className="group flex items-center gap-4 py-3.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-(--q-text-2)">
                    {t(`blog_post.product.kinds.${link.kind}`)}
                  </span>
                  <span className="mt-0.5 block font-semibold text-(--q-text-0) transition-colors group-hover:text-(--q-accent-strong)">
                    {link.title}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-sm text-(--q-text-1)">
                    {link.description}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-(--q-text-2) transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
