"use client";

import { type FormEvent, useId, useState } from "react";
import {
  buildUpdateStatements,
  countChanges,
  DEMO_COLUMNS,
  DEMO_ROWS,
  type DemoColumn,
  type DemoRow,
  isCellChanged,
} from "@/lib/hero-demo";

const CONFIRM_WORD = "APPLY";

const INITIAL_DRAFT = DEMO_ROWS.map((row) =>
  row.id === 2 ? { ...row, city: "Hamburg" } : row,
);

export type HeroDemoLabels = {
  label: string;
  pending_one: string;
  pending_other: string;
  development: string;
  production: string;
  environment: string;
  script: string;
  empty: string;
  apply: string;
  discard: string;
  prod_warning: string;
  confirm_label: string;
  cancel: string;
  applied: string;
  hint: string;
  cell: string;
};

type Environment = "development" | "production";

export function HeroDemo({ labels }: { labels: HeroDemoLabels }) {
  const [saved, setSaved] = useState<readonly DemoRow[]>(DEMO_ROWS);
  const [draft, setDraft] = useState<readonly DemoRow[]>(INITIAL_DRAFT);
  const [environment, setEnvironment] = useState<Environment>("development");
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [applied, setApplied] = useState(false);
  const id = useId();

  const count = countChanges(saved, draft);
  const statements = buildUpdateStatements(saved, draft);

  const closeConfirmation = () => {
    setConfirming(false);
    setConfirmation("");
  };

  const editCell = (index: number, column: DemoColumn, value: string) => {
    setApplied(false);
    closeConfirmation();
    setDraft((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [column]: value } : row)),
    );
  };

  const commit = () => {
    setSaved(draft);
    setApplied(true);
    closeConfirmation();
  };

  const submitConfirmation = (event: FormEvent) => {
    event.preventDefault();
    if (confirmation === CONFIRM_WORD) commit();
  };

  return (
    <section
      className="q-hero-demo"
      aria-label={labels.label}
      data-environment={environment}
    >
      <div className="q-hero-demo-bar">
        <span className="q-hero-demo-name">
          atelier <span>/ customers</span>
        </span>
        <fieldset className="q-hero-demo-env">
          <legend className="sr-only">{labels.environment}</legend>
          {(["development", "production"] as const).map((value) => (
            <label key={value} data-value={value}>
              <input
                type="radio"
                name={`${id}-environment`}
                value={value}
                checked={environment === value}
                onChange={() => {
                  setEnvironment(value);
                  closeConfirmation();
                }}
              />
              {labels[value]}
            </label>
          ))}
        </fieldset>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">id</th>
            {DEMO_COLUMNS.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {draft.map((row, index) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              {DEMO_COLUMNS.map((column) => (
                <td
                  key={column}
                  data-changed={
                    isCellChanged(saved, draft, index, column) || undefined
                  }
                >
                  <input
                    type="text"
                    value={row[column]}
                    maxLength={24}
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={labels.cell
                      .replace("{{column}}", column)
                      .replace("{{row}}", String(row.id))}
                    onChange={(event) =>
                      editCell(index, column, event.target.value)
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="q-hero-demo-script">
        <div className="q-hero-demo-script-head">
          <span>{labels.script}</span>
          <span className="q-tier" data-tier="Pro">
            Sandbox · Pro
          </span>
        </div>
        <pre>
          <code>
            {statements.length > 0 ? (
              statements.join("\n")
            ) : (
              <span className="q-hero-demo-empty">{labels.empty}</span>
            )}
          </code>
        </pre>

        {confirming ? (
          <form className="q-hero-demo-confirm" onSubmit={submitConfirmation}>
            <p id={`${id}-warning`}>{labels.prod_warning}</p>
            <label htmlFor={`${id}-confirm`}>{labels.confirm_label}</label>
            <div>
              <input
                id={`${id}-confirm`}
                type="text"
                value={confirmation}
                placeholder={CONFIRM_WORD}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-describedby={`${id}-warning`}
                // biome-ignore lint/a11y/noAutofocus: opened by the user's own click on Apply
                autoFocus
                onChange={(event) => setConfirmation(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeConfirmation();
                }}
              />
              <button type="button" onClick={closeConfirmation}>
                {labels.cancel}
              </button>
              <button
                type="submit"
                data-primary
                disabled={confirmation !== CONFIRM_WORD}
              >
                {labels.apply}
              </button>
            </div>
          </form>
        ) : (
          <div className="q-hero-demo-actions">
            <p role="status">
              {applied
                ? labels.applied
                : count > 0
                  ? (count === 1
                      ? labels.pending_one
                      : labels.pending_other
                    ).replace("{{count}}", String(count))
                  : null}
            </p>
            {count > 0 && (
              <>
                <button type="button" onClick={() => setDraft(saved)}>
                  {labels.discard}
                </button>
                <button
                  type="button"
                  data-primary
                  onClick={() =>
                    environment === "production"
                      ? setConfirming(true)
                      : commit()
                  }
                >
                  {labels.apply}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
