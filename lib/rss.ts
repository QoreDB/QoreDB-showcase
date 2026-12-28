export type RssItem = {
  title: string;
  link: string;
  description: string;
  date?: string | null;
};

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function toRfc822(date: string): string {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "" : d.toUTCString();
}

export function buildRssFeed({
  title,
  description,
  language,
  channelUrl,
  feedUrl,
  items,
}: {
  title: string;
  description: string;
  language: string;
  channelUrl: string;
  feedUrl: string;
  items: RssItem[];
}): string {
  const lastBuildDate = items[0]?.date ? toRfc822(items[0].date) : "";
  const entries = items
    .map((item) => {
      const pubDate = item.date ? toRfc822(item.date) : "";
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : "",
        `      <description>${escapeXml(item.description)}</description>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(channelUrl)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(description)}</description>
    <language>${language}</language>${lastBuildDate ? `\n    <lastBuildDate>${lastBuildDate}</lastBuildDate>` : ""}
${entries}
  </channel>
</rss>
`;
}

export function rssResponse(xml: string) {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
