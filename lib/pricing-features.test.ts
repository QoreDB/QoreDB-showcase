import assert from "node:assert/strict";
import test from "node:test";
import {
  CORE_FEATURES,
  PRO_FEATURES,
  splitFeatureLabel,
  TEAM_FEATURES,
} from "./pricing-features";

test("splits a feature name from its detail in every punctuation style", () => {
  assert.deepEqual(splitFeatureLabel("Time Travel : historique des lignes"), {
    name: "Time Travel",
    detail: "historique des lignes",
  });
  assert.equal(
    splitFeatureLabel("Time Travel – Zeilenverlauf").detail,
    "Zeilenverlauf",
  );
  assert.equal(splitFeatureLabel("Time Travel：行历史").detail, "行历史");
});

test("keeps labels without a detail whole", () => {
  for (const label of ["Federated queries", "Assistant (BYOK: OpenAI)"]) {
    assert.deepEqual(splitFeatureLabel(label), { name: label, detail: null });
  }
});

test("keeps every feature id unique, as they are link targets", () => {
  const ids = [...CORE_FEATURES, ...PRO_FEATURES, ...TEAM_FEATURES].map(
    ({ id }) => id,
  );
  assert.equal(new Set(ids).size, ids.length);
});
