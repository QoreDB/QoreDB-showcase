import { ChevronDown, Download, ExternalLink } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { GithubRelease } from "@/lib/github";
import { getIntlLocale } from "@/lib/locale";
import { getReleaseExcerpt, getReleaseNotes } from "@/lib/release-notes";
import "../docs/docs-prose.css";
import "./release-card.css";

const OLDER_RELEASE_EXCERPT = 450;

interface ReleaseCardProps {
  release: GithubRelease;
  isLatest: boolean;
}

export function ReleaseCard({ release, isLatest }: ReleaseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const notes = getReleaseNotes(release.body);
  const excerpt = isLatest
    ? getReleaseExcerpt(notes)
    : getReleaseExcerpt(notes, OLDER_RELEASE_EXCERPT);
  const shouldTruncate = excerpt.length < notes.length;
  const status = release.draft
    ? "draft"
    : release.prerelease
      ? "prerelease"
      : isLatest
        ? "latest"
        : null;

  return (
    <article
      className="q-release"
      aria-labelledby={titleId}
      data-latest={isLatest || undefined}
    >
      <header className="q-release-head">
        <h2 id={titleId}>{release.tag_name}</h2>
        {status && (
          <span className="q-release-status" data-status={status}>
            {t(`changelog.${status}`)}
          </span>
        )}
        <time dateTime={release.published_at}>
          {new Date(release.published_at).toLocaleDateString(
            getIntlLocale(i18n.language),
            { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" },
          )}
        </time>
      </header>

      <div className="q-release-body docs-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {isExpanded ? notes : excerpt}
        </ReactMarkdown>
      </div>

      <footer className="q-release-foot">
        {shouldTruncate && (
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? t("changelog.show_less") : t("changelog.read_more")}
            <ChevronDown aria-hidden="true" />
          </button>
        )}
        <a href={release.html_url} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" />
          {t("changelog.view_on_github")}
        </a>
        {release.assets.length > 0 && (
          <details>
            <summary>
              <Download aria-hidden="true" />
              {t("changelog.files")} ({release.assets.length})
            </summary>
            <ul>
              {release.assets.map((asset) => (
                <li key={asset.id}>
                  <a href={asset.browser_download_url}>
                    <span>{asset.name}</span>
                    <span>{(asset.size / 1024 / 1024).toFixed(1)} MB</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </footer>
    </article>
  );
}
