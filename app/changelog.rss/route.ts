import { getReleases } from "@/lib/github";
import { buildRssFeed, rssResponse } from "@/lib/rss";
import { getAbsoluteUrl } from "@/lib/seo";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const releases = await getReleases();

  return rssResponse(
    buildRssFeed({
      title: "QoreDB Changelog",
      description: "Releases, fixes and new capabilities for QoreDB.",
      language: "en",
      channelUrl: getAbsoluteUrl("/en/changelog"),
      feedUrl: getAbsoluteUrl("/changelog.rss"),
      items: releases
        .filter((release) => !release.draft)
        .slice(0, 50)
        .map((release) => ({
          title: release.name?.trim() || release.tag_name,
          link:
            release.html_url ??
            getAbsoluteUrl(`/en/changelog#${release.tag_name}`),
          description: release.body?.trim() || `Release ${release.tag_name}`,
          date: release.published_at ?? release.created_at,
        })),
    }),
  );
}
