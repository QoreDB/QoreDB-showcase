import assert from "node:assert/strict";
import test from "node:test";
import { pickTranslations } from "./translation-resources";

test("keeps only the requested branches", () => {
  const source = {
    nav: { home: "Home" },
    pricing: { core: { cta: "Go", body: "Long" } },
    legal: "Long",
  };
  assert.deepEqual(
    pickTranslations(source, ["nav", "pricing.core.cta", "missing.key"]),
    { nav: { home: "Home" }, pricing: { core: { cta: "Go" } } },
  );
});
