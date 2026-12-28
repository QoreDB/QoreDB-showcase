import assert from "node:assert/strict";
import test from "node:test";
import { getReleaseExcerpt, getReleaseNotes } from "./release-notes";

test("drops the duplicated title and normalizes line endings", () => {
  assert.equal(
    getReleaseNotes("# QoreDB v1 - Release Notes\r\n\r\n> Intro\r\n"),
    "> Intro",
  );
});

test("drops the generated version heading but keeps real sections", () => {
  assert.equal(
    getReleaseNotes("## [0.1.42] - 2026-12-08\n\n### CI/CD\n\n- one"),
    "### CI/CD\n\n- one",
  );
  assert.equal(getReleaseNotes("## Fixes\n\n- one"), "## Fixes\n\n- one");
});

test("cuts between blocks and never ends on a heading or label", () => {
  const notes = `> **Bold** intro\n\n## One\n\n${"- item\n".repeat(150)}\n**Two**\n\n${"text ".repeat(100)}`;
  const excerpt = getReleaseExcerpt(notes);
  assert.ok(notes.startsWith(excerpt));
  assert.ok(excerpt.endsWith("- item"));
});

test("keeps a code fence whole", () => {
  const notes = `\`\`\`sql\n${"a".repeat(1090)}\n\n${"b".repeat(50)}\n\`\`\`\n\ntail ${"c".repeat(1100)}`;
  assert.equal(getReleaseExcerpt(notes).match(/```/g)?.length, 2);
});

test("returns short notes untouched", () => {
  assert.equal(getReleaseExcerpt("## Fixes\n\n- one"), "## Fixes\n\n- one");
});
