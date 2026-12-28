import type { Resource } from "i18next";

// Keys read by browser components that can appear on any page. Everything else
// is sent only by the pages that need it, through <PageTranslations>.
export const SHARED_TRANSLATION_KEYS = [
  "a11y",
  "blog_post",
  "changelog",
  "docs",
  "footer",
  "language_switcher",
  "nav",
  "newsletter_page",
] as const;

type Tree = { [key: string]: unknown };

function isTree(value: unknown): value is Tree {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function pickTranslations(source: unknown, paths: readonly string[]) {
  const picked: Tree = {};

  for (const path of paths) {
    const segments = path.split(".");
    let from: unknown = source;
    for (const segment of segments) {
      from = isTree(from) ? from[segment] : undefined;
    }
    if (from === undefined) continue;

    let target = picked;
    for (const segment of segments.slice(0, -1)) {
      const next = isTree(target[segment]) ? target[segment] : {};
      target[segment] = next;
      target = next as Tree;
    }
    target[segments[segments.length - 1]] = from;
  }

  return picked;
}

export function pickResources(
  resources: Resource,
  keys: readonly string[] = [],
  namespace = "common",
): Resource {
  return Object.fromEntries(
    Object.entries(resources).map(([language, namespaces]) => [
      language,
      {
        [namespace]: pickTranslations(namespaces[namespace], [
          ...SHARED_TRANSLATION_KEYS,
          ...keys,
        ]) as Resource[string][string],
      },
    ]),
  );
}
