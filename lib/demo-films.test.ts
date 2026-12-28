import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import films from "./data/demo-films.json";
import { formatDuration } from "./demo-films";

const LOCALES = ["fr", "en", "es", "it", "de", "zh", "ja"];

test("every film has its video, its poster and one translated step per cue", () => {
  for (const [key, film] of Object.entries(films)) {
    assert.ok(existsSync(`public/videos/${film.file}`), film.file);
    assert.ok(existsSync(`public/images/films/${key}.webp`), key);
    assert.ok(film.cues.every((cue) => cue < film.seconds));
    for (const locale of LOCALES) {
      const { home } = JSON.parse(
        readFileSync(`locales/${locale}/common.json`, "utf8"),
      );
      assert.equal(
        home.demo.films[key].steps.length,
        film.cues.length,
        `${locale} ${key}`,
      );
    }
  }
});

test("formats a duration as minutes and seconds", () => {
  assert.equal(formatDuration(9.6), "0:10");
  assert.equal(formatDuration(72), "1:12");
});
