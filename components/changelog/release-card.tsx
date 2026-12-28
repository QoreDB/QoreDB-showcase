import { motion } from "framer-motion";
import { Download, ExternalLink, Tag } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import type { GithubRelease } from "@/lib/github";
import { getIntlLocale } from "@/lib/locale";
import { getReleaseExcerpt, getReleaseNotes } from "@/lib/release-notes";
import { Badge } from "../ui/badge";
import "../docs/docs-prose.css";

interface ReleaseCardProps {
  release: GithubRelease;
  index: number;
  isLatest: boolean;
}

export function ReleaseCard({ release, index, isLatest }: ReleaseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t, i18n } = useTranslation();
  const notes = getReleaseNotes(release.body);
  const excerpt = getReleaseExcerpt(notes);
  const shouldTruncate = excerpt.length < notes.length;
  const displayBody = isExpanded ? notes : excerpt;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-colors hover:bg-white/10"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
        <div className="md:w-1/4">
          <div className="sticky top-24 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-primary">
              <Tag className="h-5 w-5" />
              <span className="text-xl font-bold">{release.tag_name}</span>
            </div>

            <time
              dateTime={release.published_at}
              className="text-sm text-muted-foreground"
            >
              {new Date(release.published_at).toLocaleDateString(
                getIntlLocale(i18n.language),
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                },
              )}
            </time>

            <div className="flex flex-wrap gap-2">
              {release.prerelease && (
                <Badge
                  variant="secondary"
                  className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                >
                  {t("changelog.prerelease")}
                </Badge>
              )}
              {release.draft && (
                <Badge
                  variant="secondary"
                  className="bg-gray-500/10 text-gray-500 border-gray-500/20"
                >
                  {t("changelog.draft")}
                </Badge>
              )}
              {isLatest && (
                <Badge
                  variant="secondary"
                  className="bg-green-500/10 text-green-500 border-green-500/20"
                >
                  {t("changelog.latest")}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="md:w-3/4 space-y-6">
          <h2 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
            {release.name || release.tag_name}
          </h2>

          <div className="docs-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {displayBody}
            </ReactMarkdown>
          </div>

          {shouldTruncate && (
            <Button
              variant="link"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-0 h-auto font-semibold text-primary"
            >
              {isExpanded
                ? t("changelog.show_less", "Show less")
                : t("changelog.read_more", "Read more")}
            </Button>
          )}

          <div className="space-y-4 pt-4 border-t border-white/5">
            <Button variant="outline" size="sm" asChild className="gap-2">
              <a
                href={release.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" />
                {t("changelog.view_on_github")}
              </a>
            </Button>
            {release.assets.length > 0 && (
              <details>
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  {t("changelog.files")} ({release.assets.length})
                </summary>
                <div className="mt-3 flex flex-wrap gap-3">
                  {release.assets.map((asset) => (
                    <Button
                      key={asset.id}
                      variant="ghost"
                      size="sm"
                      asChild
                      className="gap-2"
                    >
                      <a href={asset.browser_download_url}>
                        <Download className="h-4 w-4" />
                        {asset.name}
                        <span className="text-xs text-muted-foreground ml-1">
                          ({(asset.size / 1024 / 1024).toFixed(1)} MB)
                        </span>
                      </a>
                    </Button>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
