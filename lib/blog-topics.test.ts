import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { rankRelatedPosts } from "./blog-related";
import {
  getPostDatabases,
  getProductLinks,
  MAX_PRODUCT_LINKS,
  type ProductLink,
} from "./blog-topics";
import { getCompetitor } from "./compare";
import { getDatabase } from "./databases";
import { getFeaturePage } from "./features";

const post = (title: string, slug = "x", category?: string) => ({
  _id: slug,
  title,
  slug: { current: slug },
  publishedAt: "2026-05-01T09:00:00.000Z",
  category,
});

const SAMPLES = [
  "Comment exporter une base PostgreSQL en CSV, JSON et Parquet",
  "Le mode Sandbox de QoreDB : tester ses modifications",
  "Notebook, Time Travel, Query Replay, Data Contracts, Instant Data API",
  "Les plugins, les migrations, la fédération et la production",
  "Diff entre Prod et Staging, requêtes lentes, masquage, coffre-fort",
  "Agent IA, serveur MCP, CLI, URL de connexion, open core, éditeur SQL",
  "Data Grid, full-text, triggers, Query Library, onboarding, drivers, Rust",
  "SQLite MySQL MariaDB SQL Server MongoDB Redis DuckDB ClickHouse",
  "CockroachDB Snowflake BigQuery Elasticsearch OpenSearch Cassandra",
  "DBeaver vs DataGrip vs TablePlus",
  "Un titre sans aucun sujet connu",
];

function destinationExists(link: ProductLink) {
  switch (link.kind) {
    case "database":
      return Boolean(getDatabase(link.slug));
    case "feature":
      return Boolean(getFeaturePage(link.slug));
    case "compare":
      return Boolean(getCompetitor(link.slug));
    case "doc":
      return ["fr", "en"].every((locale) =>
        existsSync(path.join("content/docs", locale, `${link.slug}.mdx`)),
      );
  }
}

test("every product link points to an existing page", () => {
  for (const title of SAMPLES) {
    const links = getProductLinks(post(title), "Security");
    assert.ok(links.length > 0 && links.length <= MAX_PRODUCT_LINKS, title);
    for (const link of links) {
      assert.ok(destinationExists(link), `${link.kind}:${link.slug}`);
    }
  }
});

test("matches a topic with or without accents", () => {
  assert.deepEqual(
    getProductLinks(post("La fédération dans QoreDB")),
    getProductLinks(post("La federation dans QoreDB")),
  );
});

test("finds the engines named in a title", () => {
  assert.deepEqual(
    getPostDatabases(post("Faire un JOIN entre PostgreSQL et MongoDB")),
    ["postgresql", "mongodb"],
  );
});

test("related posts share a subject and skip the post and its duplicates", () => {
  const current = post("Connect to PostgreSQL through an SSH tunnel", "ssh-1");
  const related = rankRelatedPosts(
    current,
    [
      current,
      post("Connect to PostgreSQL through an SSH tunnel: guide", "ssh-2"),
      post("Theming in QoreDB", "theme"),
      post("Audit slow queries in PostgreSQL", "slow"),
    ],
    1,
  );
  assert.deepEqual(
    related.map((entry) => entry.slug.current),
    ["slow"],
  );
});
