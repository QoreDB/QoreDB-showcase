// SPDX-License-Identifier: Apache-2.0

import assert from "node:assert/strict";
import test from "node:test";

import {
  extractSegments,
  type Translation,
  validateTranslation,
} from "./segments";

const post = {
  _id: "abc",
  title: "Exporter PostgreSQL",
  excerpt: "Trois façons d'exporter une table.",
  body: [],
};

const translation: Translation = {
  title: "Export PostgreSQL",
  slug: "export-postgresql",
  excerpt: "Three ways to export a table.",
  seoTitle: "",
  blocks: [],
  callouts: [],
  images: [],
  code: [],
};

test("sends the excerpt and the search title for translation", () => {
  const segments = extractSegments(post);
  assert.equal(segments.excerpt, post.excerpt);
  assert.equal(segments.seoTitle, "");
  assert.deepEqual(validateTranslation(segments, translation), []);
});

test("rejects a translation that lost the excerpt or invented a title", () => {
  const segments = extractSegments(post);
  assert.deepEqual(
    validateTranslation(segments, {
      ...translation,
      excerpt: "",
      seoTitle: "Invented",
    }),
    ["excerpt missing or unexpected", "seoTitle missing or unexpected"],
  );
});
