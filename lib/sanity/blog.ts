import { type PostIndexEntry, rankRelatedPosts } from "@/lib/blog-related";
import { type AppLocale, isSupportedLocale } from "@/lib/locale";
import type { PostDocument } from "@/types/posts";
import { client } from "./client";
import { POST_INDEX_QUERY, POSTS_BY_ID_QUERY } from "./queries";

export const RELATED_POSTS_LIMIT = 3;

const HAS_OWN_POSTS_QUERY = `count(*[_type == "post" && defined(slug.current) && (!defined(language) && $language == 'fr' || language == $language)]) > 0`;

const POST_LANGUAGES_QUERY = `array::unique(*[_type == "post" && defined(slug.current)].language)`;

export async function getLocalesWithOwnPosts(): Promise<AppLocale[]> {
  const languages = await client.fetch<Array<string | null>>(
    POST_LANGUAGES_QUERY,
    {},
    { next: { revalidate: 3600 } },
  );

  const normalized = languages.map((language) => language ?? "fr");

  return [...new Set(normalized.filter(isSupportedLocale))];
}

export async function resolveBlogLocale(locale: string): Promise<string> {
  if (locale === "en" || locale === "fr") return locale;
  const hasOwnContent = await client.fetch<boolean>(
    HAS_OWN_POSTS_QUERY,
    { language: locale },
    { next: { revalidate: 3600 } },
  );
  return hasOwnContent ? locale : "en";
}

export async function getRelatedPosts(
  post: PostDocument,
  category: string | undefined,
  language: string,
): Promise<PostDocument[]> {
  const manual = (post.related ?? []).filter(
    (related): related is PostDocument =>
      Boolean(related) && "slug" in related && Boolean(related.slug?.current),
  );
  if (manual.length >= RELATED_POSTS_LIMIT) {
    return manual.slice(0, RELATED_POSTS_LIMIT);
  }

  const index = await client.fetch<PostIndexEntry[]>(
    POST_INDEX_QUERY,
    { language },
    { next: { revalidate: 3600 } },
  );
  const picked = new Set(manual.map((related) => related._id));
  const ids = rankRelatedPosts(
    { ...post, category },
    index.filter((entry) => !picked.has(entry._id)),
    RELATED_POSTS_LIMIT - manual.length,
  ).map((entry) => entry._id);
  const posts = await client.fetch<PostDocument[]>(
    POSTS_BY_ID_QUERY,
    { ids },
    { next: { revalidate: 3600 } },
  );

  return [
    ...manual,
    ...ids.flatMap((id) => posts.find((entry) => entry._id === id) ?? []),
  ];
}
