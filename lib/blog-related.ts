import { getTopicIds } from "@/lib/blog-topics";
import type { PostDocument } from "@/types/posts";

export type PostIndexEntry = Pick<
  PostDocument,
  "_id" | "title" | "slug" | "publishedAt"
> & { category?: string | null };

const STOPWORDS = new Set(
  "qoredb a an and avec client clients comment complete dans database databases de des donnees du en et for from guide how in la le les of on ou par plutot pour pourquoi que qui sans sur the to un une vos what why with your base bases 2026".split(
    " ",
  ),
);

const NEAR_DUPLICATE = 0.6;

function titleTokens(title = "") {
  return new Set(
    title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 1 && !STOPWORDS.has(token)),
  );
}

export function rankRelatedPosts(
  current: PostIndexEntry,
  candidates: readonly PostIndexEntry[],
  limit = 3,
): PostIndexEntry[] {
  const topics = new Set(getTopicIds(current));
  const tokens = titleTokens(current.title);

  return candidates
    .flatMap((candidate) => {
      if (candidate.slug.current === current.slug.current) return [];

      const candidateTokens = titleTokens(candidate.title);
      const shared = [...candidateTokens].filter((token) => tokens.has(token));
      const union = new Set([...tokens, ...candidateTokens]).size || 1;
      const similarity = shared.length / union;
      if (similarity >= NEAR_DUPLICATE) return [];

      const sharedTopics = getTopicIds(candidate).filter((id) =>
        topics.has(id),
      ).length;
      const score =
        sharedTopics * 2 +
        similarity * 4 +
        (candidate.category && candidate.category === current.category
          ? 0.5
          : 0);

      return [{ candidate, score }];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.candidate.publishedAt ?? "").localeCompare(
          a.candidate.publishedAt ?? "",
        ),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
