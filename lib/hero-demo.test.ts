import assert from "node:assert/strict";
import test from "node:test";
import { buildUpdateStatements, countChanges, DEMO_ROWS } from "./hero-demo";

test("writes one UPDATE per changed row and escapes quotes", () => {
  const draft = DEMO_ROWS.map((row) =>
    row.id === 1 ? { ...row, name: "L'Atelier", plan: "team" } : row,
  );
  assert.equal(countChanges(DEMO_ROWS, draft), 1);
  assert.deepEqual(buildUpdateStatements(DEMO_ROWS, draft), [
    `UPDATE "public"."customers"\nSET "name" = 'L''Atelier', "plan" = 'team'\nWHERE "id" = 1;`,
  ]);
});

test("writes nothing when a cell gets its saved value back", () => {
  assert.deepEqual(buildUpdateStatements(DEMO_ROWS, [...DEMO_ROWS]), []);
});
