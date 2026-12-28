import type { PostDocument } from "@/types/posts";

export type ProductLink =
  | { kind: "database"; slug: string }
  | { kind: "feature"; slug: string }
  | { kind: "compare"; slug: string }
  | { kind: "doc"; slug: string };

type Topic = { id: string; pattern: RegExp; links: ProductLink[] };

const database = (slug: string): ProductLink => ({ kind: "database", slug });
const feature = (slug: string): ProductLink => ({ kind: "feature", slug });
const compare = (slug: string): ProductLink => ({ kind: "compare", slug });
const doc = (slug: string): ProductLink => ({ kind: "doc", slug });

const engine = (slug: string, pattern: RegExp): Topic => ({
  id: slug,
  pattern,
  links: [database(slug)],
});

// Order matters: the first topics that match provide the first links.
const TOPICS: readonly Topic[] = [
  { id: "dbeaver", pattern: /\bdbeaver\b/, links: [compare("dbeaver")] },
  { id: "datagrip", pattern: /\bdatagrip\b/, links: [compare("datagrip")] },
  { id: "tableplus", pattern: /\btableplus\b/, links: [compare("tableplus")] },
  {
    id: "ssh",
    pattern: /\b(ssh|tunnels?)\b/,
    links: [doc("connections/ssh-tunneling")],
  },
  {
    id: "export",
    pattern: /\b(export\w*|parquet|csv)\b/,
    links: [doc("querying/results-and-exports")],
  },
  {
    id: "er-diagram",
    pattern:
      /\b(diagram(me)?|virtual relations?|relations? virtuelles?|foreign key)\b/,
    links: [doc("schema/er-diagram")],
  },
  {
    id: "federation",
    pattern: /\b(federation|federer|join|jointure)\b/,
    links: [feature("federation")],
  },
  {
    id: "migrations",
    pattern: /\b(migrations?|drift|blast radius)\b/,
    links: [
      feature("migrations"),
      doc("diff-and-migrations/migrations-manager"),
    ],
  },
  {
    id: "replay",
    pattern: /\breplay\b/,
    links: [feature("query-replay")],
  },
  {
    id: "contracts",
    pattern: /\b(data contracts?|contrats?)\b/,
    links: [feature("data-contracts")],
  },
  {
    id: "time-travel",
    pattern: /\btime travel\b/,
    links: [feature("time-travel")],
  },
  {
    id: "instant-api",
    pattern: /\b(instant data api)\b/,
    links: [feature("instant-api")],
  },
  {
    id: "sandbox",
    pattern: /\b(sandbox mode|mode sandbox|bac a sable)\b/,
    links: [feature("sandbox"), doc("security/sandbox-mode")],
  },
  {
    id: "notebooks",
    pattern: /\bnotebooks?\b/,
    links: [feature("notebooks")],
  },
  {
    id: "plugins",
    pattern: /\b(plugins?|marketplace|wasm|cellactions|cellrenderers)\b/,
    links: [feature("plugins"), doc("plugins/introduction")],
  },
  {
    id: "diff",
    pattern: /\b(diff|comparer|compare|snapshots?|staging)\b/,
    links: [doc("diff-and-migrations/data-diff")],
  },
  {
    id: "slow-queries",
    pattern:
      /\b(slow|lentes?|n plus (one|1)|p95|index|indexes|tendances|trends)\b/,
    links: [doc("querying/query-trends")],
  },
  {
    id: "masking",
    pattern: /\b(masking|masquage)\b/,
    links: [doc("security/column-masking")],
  },
  {
    id: "vault",
    pattern:
      /\b(vault|coffre|credentials?|identifiants|app lock|chiffr\w*|encrypt\w*)\b/,
    links: [doc("security/vault-encryption")],
  },
  {
    id: "safety",
    pattern:
      /\b(production|destructive\w*|destructrices?|garde fous?|safeguards?|guardrails?|mutations|environnements?|environment|rate limiting)\b/,
    links: [
      feature("production-safety"),
      doc("security/sql-safety-validation"),
    ],
  },
  {
    id: "ai",
    pattern:
      /\b(ai|ia|agents? ia|database agent|natural language|langage naturel)\b/,
    links: [doc("ai-features/overview")],
  },
  { id: "mcp", pattern: /\bmcp\b/, links: [doc("automation/mcp-server")] },
  {
    id: "cli",
    pattern: /\b(cli|ci|junit|terminal)\b/,
    links: [doc("automation/cli")],
  },
  {
    id: "connection-url",
    pattern: /\b(dsn|url de connexion|connection url|connection string)\b/,
    links: [doc("reference/connection-urls")],
  },
  {
    id: "open-core",
    pattern: /\b(open core|spdx|premium|licen[cs]e)\b/,
    links: [doc("introduction/open-core-model")],
  },
  {
    id: "editor",
    pattern:
      /\b(sql editor|editeur sql|codemirror|multi statement|parameteri[sz]ed|parametrees)\b/,
    links: [doc("querying/editor")],
  },
  engine("postgresql", /\b(postgres|postgresql)\b/),
  engine("mysql", /\bmysql\b/),
  engine("mariadb", /\bmariadb\b/),
  engine("sqlite", /\bsqlite\b/),
  engine("sql-server", /\b(sql server|tiberius)\b/),
  engine("mongodb", /\b(mongodb|bson)\b/),
  engine("redis", /\bredis\b/),
  engine("duckdb", /\bduckdb\b/),
  engine("clickhouse", /\bclickhouse\b/),
  engine("cockroachdb", /\bcockroachdb\b/),
  engine("snowflake", /\bsnowflake\b/),
  engine("bigquery", /\bbigquery\b/),
  engine("elasticsearch", /\belasticsearch\b/),
  engine("opensearch", /\bopensearch\b/),
  engine("cassandra", /\b(cassandra|cql)\b/),
  {
    id: "client-choice",
    pattern:
      /\b(meilleurs?|best|choisir|choose|which|quel|proprietaire|proprietary|specialise|specialized)\b.*\b(clients?|outils?)\b|\bvs\b/,
    links: [compare("dbeaver"), compare("tableplus")],
  },
  {
    id: "grid",
    pattern:
      /\b(data grid|inline edit|bulk edit\w*|edition en masse|infinite scroll|binary column|colonne binaire|row counts?|nombre de lignes|pagination)\b/,
    links: [doc("querying/results-and-exports")],
  },
  {
    id: "full-text",
    pattern: /\b(full text|fulltext|global search)\b/,
    links: [doc("schema/browser"), doc("connections/supported-databases")],
  },
  {
    id: "schema-objects",
    pattern:
      /\b(triggers?|stored procedures?|procedures stockees|vacuum|ddl|virtual relations?)\b/,
    links: [doc("schema/browser")],
  },
  {
    id: "query-library",
    pattern: /\b(query library|favoris|favorites)\b/,
    links: [doc("querying/saved-queries")],
  },
  {
    id: "onboarding",
    pattern: /\b(onboarding|test de connexion|connection testing)\b/,
    links: [doc("getting-started/first-connection")],
  },
  {
    id: "drivers",
    pattern:
      /\b(drivers?|dataengine|driverregistry|34 (moteurs|engines)|tls|entre moteurs|between engines|sqlx|annulation|cancellation)\b/,
    links: [
      doc("connections/supported-databases"),
      doc("reference/driver-limitations"),
    ],
  },
  {
    id: "internals",
    pattern:
      /\b(tauri|rust|crates|repository checker|bundle|supply chain|approvisionnement|fixtures|architecture)\b/,
    links: [doc("resources/contributing"), feature("plugins")],
  },
];

const FALLBACK_LINKS: Record<string, ProductLink[]> = {
  Security: [feature("production-safety"), doc("security/best-practices")],
  "Open Source": [
    doc("introduction/open-core-model"),
    doc("resources/contributing"),
  ],
};

const DEFAULT_LINKS: ProductLink[] = [
  doc("introduction/what-is-qoredb"),
  doc("connections/supported-databases"),
];

export const MAX_PRODUCT_LINKS = 3;

type TopicSource = Pick<PostDocument, "title"> & {
  slug?: PostDocument["slug"];
};

function searchableText(post: TopicSource) {
  return `${post.title ?? ""} ${post.slug?.current ?? ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_’'+:,.()/]+/g, " ")
    .replace(/\s+/g, " ");
}

function matchTopics(post: TopicSource) {
  const text = searchableText(post);
  return TOPICS.filter((topic) => topic.pattern.test(text));
}

export function getTopicIds(post: TopicSource) {
  return matchTopics(post).map((topic) => topic.id);
}

export function getPostDatabases(post: TopicSource) {
  return matchTopics(post).flatMap((topic) =>
    topic.links.flatMap((link) => (link.kind === "database" ? link.slug : [])),
  );
}

export function getProductLinks(
  post: TopicSource,
  category?: string,
): ProductLink[] {
  const topics = matchTopics(post);
  // One link per topic first, so a post about SSH and PostgreSQL gets both.
  const ordered = [
    ...topics.flatMap((topic) => topic.links.slice(0, 1)),
    ...topics.flatMap((topic) => topic.links.slice(1)),
  ];
  const links =
    ordered.length > 0
      ? ordered
      : (FALLBACK_LINKS[category ?? ""] ?? DEFAULT_LINKS);
  const seen = new Set<string>();

  return links
    .filter((link) => {
      const key = `${link.kind}:${link.slug}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_PRODUCT_LINKS);
}
