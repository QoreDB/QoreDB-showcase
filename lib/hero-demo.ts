export const DEMO_COLUMNS = ["name", "city", "plan"] as const;

export type DemoColumn = (typeof DEMO_COLUMNS)[number];
export type DemoRow = { id: number } & Record<DemoColumn, string>;

export const DEMO_ROWS: readonly DemoRow[] = [
  { id: 1, name: "Ada Martin", city: "Lyon", plan: "pro" },
  { id: 2, name: "Jonas Weber", city: "Berlin", plan: "team" },
  { id: 3, name: "Mei Tanaka", city: "Osaka", plan: "free" },
  { id: 4, name: "Lucia Rossi", city: "Torino", plan: "pro" },
];

export function isCellChanged(
  saved: readonly DemoRow[],
  draft: readonly DemoRow[],
  index: number,
  column: DemoColumn,
) {
  return saved[index][column] !== draft[index][column];
}

export function countChanges(
  saved: readonly DemoRow[],
  draft: readonly DemoRow[],
) {
  return draft.filter((_, index) =>
    DEMO_COLUMNS.some((column) => isCellChanged(saved, draft, index, column)),
  ).length;
}

const quote = (value: string) => `'${value.replace(/'/g, "''")}'`;

export function buildUpdateStatements(
  saved: readonly DemoRow[],
  draft: readonly DemoRow[],
): string[] {
  return draft.flatMap((row, index) => {
    const assignments = DEMO_COLUMNS.filter((column) =>
      isCellChanged(saved, draft, index, column),
    ).map((column) => `"${column}" = ${quote(row[column])}`);

    return assignments.length > 0
      ? `UPDATE "public"."customers"\nSET ${assignments.join(", ")}\nWHERE "id" = ${row.id};`
      : [];
  });
}
