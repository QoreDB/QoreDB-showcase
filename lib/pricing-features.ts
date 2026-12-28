export type PlanFeature = { id: string; key: string };

/** Ids are link targets: the desktop app opens /pricing#<id> (its pricing.ts). */
export const CORE_FEATURES: PlanFeature[] = [
  "drivers",
  "mcp",
  "trends",
  "crud",
  "notebooks",
  "migrations",
  "workspaces",
  "grid",
  "er_diagram",
  "ddl",
  "vault",
  "ssh",
  "safety",
  "export_basic",
  "shortcuts",
].map((key) => ({
  key,
  id: key === "er_diagram" ? "er-diagram" : `core-${key}`,
}));

export const PRO_FEATURES: PlanFeature[] = [
  { key: "everything_core", id: "everything-core" },
  { key: "sandbox", id: "sandbox" },
  { key: "schema_diff", id: "migrations" },
  { key: "query_replay", id: "query-replay" },
  { key: "data_contracts", id: "contracts" },
  { key: "time_travel", id: "time-travel" },
  { key: "visual_diff", id: "diff" },
  { key: "federation", id: "federation" },
  { key: "instant_api", id: "instant-api" },
  { key: "ai", id: "ai" },
  { key: "profiling", id: "profiling" },
  { key: "index_suggestions", id: "index-suggestions" },
  { key: "masking", id: "column-masking" },
  { key: "audit_advanced", id: "audit" },
  { key: "security_rules", id: "safety" },
  { key: "bulk_edit", id: "bulk-edit" },
  { key: "data_generator", id: "data-generator" },
  { key: "export_advanced", id: "export" },
  { key: "library_advanced", id: "library" },
  { key: "virtual_relations", id: "virtual-relations" },
];

export const TEAM_FEATURES: PlanFeature[] = [
  "everything_pro",
  "seat_management",
  "central_billing",
  "priority_support",
].map((key) => ({ key, id: `team-${key}` }));

/** Labels read "Name: detail"; a colon inside parentheses is part of the name. */
export function splitFeatureLabel(label: string) {
  const match = /\s*[:：]\s*|\s–\s/.exec(label);
  if (!match || label.slice(0, match.index).includes("(")) {
    return { name: label, detail: null };
  }
  return {
    name: label.slice(0, match.index),
    detail: label.slice(match.index + match[0].length),
  };
}
