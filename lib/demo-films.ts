import type { TFunction } from "i18next";
import films from "@/lib/data/demo-films.json";

export type DemoFilmKey = keyof typeof films;

export type DemoFilmView = {
  key: DemoFilmKey;
  label: string;
  alt: string;
  source: string;
  poster: string;
  duration: string;
  steps: { time: number; label: string }[];
};

export function formatDuration(seconds: number) {
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}

/** Durations and step times are written by scripts/showcase-media/films.mjs. */
export function getDemoFilms(
  keys: readonly DemoFilmKey[],
  t: TFunction,
): DemoFilmView[] {
  return keys.map((key) => {
    const film = films[key];
    const steps = t(`home.demo.films.${key}.steps`, {
      returnObjects: true,
    }) as string[];
    return {
      key,
      label: t(`home.demo.films.${key}.label`),
      alt: t(`home.demo.films.${key}.alt`),
      source: `/videos/${film.file}`,
      poster: `/images/films/${key}.webp`,
      duration: formatDuration(film.seconds),
      steps: film.cues.map((time, index) => ({ time, label: steps[index] })),
    };
  });
}
