import { notFound } from "next/navigation";
import { useTranslation as getTranslation } from "@/app/[locale]/i18n";
import { getPostExcerpt } from "@/lib/blog-content";
import { isSupportedLocale } from "@/lib/locale";
import { buildRssFeed, rssResponse } from "@/lib/rss";
import { resolveBlogLocale } from "@/lib/sanity/blog";
import { client } from "@/lib/sanity/client";
import { RSS_POSTS_QUERY } from "@/lib/sanity/queries";
import { getLocalizedUrl } from "@/lib/seo";
import type { PostDocument } from "@/types/posts";

export const revalidate = 3600;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();

  const [{ t }, language] = await Promise.all([
    getTranslation(locale, "common"),
    resolveBlogLocale(locale),
  ]);
  const posts = await client.fetch<PostDocument[]>(
    RSS_POSTS_QUERY,
    { language },
    { next: { revalidate } },
  );

  return rssResponse(
    buildRssFeed({
      title: t("blog_page.title"),
      description: t("metadata.blog_description"),
      language,
      channelUrl: getLocalizedUrl(language, "/blog"),
      feedUrl: getLocalizedUrl(locale, "/blog/rss.xml"),
      items: posts.map((post) => ({
        title: post.title ?? "QoreDB",
        link: getLocalizedUrl(language, `/blog/${post.slug.current}`),
        description: getPostExcerpt(post, 400),
        date: post.publishedAt,
      })),
    }),
  );
}
