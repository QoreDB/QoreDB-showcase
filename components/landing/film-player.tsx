"use client";

import Image from "next/image";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import type { DemoFilmView } from "@/lib/demo-films";

export type FilmPlayerLabels = {
  films: string;
  play: string;
  loading: string;
  error: string;
  retry: string;
  open: string;
};

export function FilmPlayer({
  films,
  labels,
}: {
  films: DemoFilmView[];
  labels: FilmPlayerLabels;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playRequestRef = useRef(0);
  const [selected, setSelected] = useState(0);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(-1);
  const film = films[selected];

  useEffect(() => {
    if (started) videoRef.current?.focus();
  }, [started]);

  function play(target = film, from = 0) {
    const video = videoRef.current;
    if (!video) return;
    const request = ++playRequestRef.current;
    setFailed(false);
    setLoading(true);
    setStarted(true);
    // Attach the source inside the user gesture: no media request on page load,
    // and native playback retains user activation on mobile browsers.
    video.src = target.source;
    video.load();
    if (from > 0) video.currentTime = from;
    void video.play().catch((error: unknown) => {
      if (request !== playRequestRef.current) return;
      setLoading(false);
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFailed(true);
    });
  }

  function activate(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    play();
  }

  function select(index: number) {
    if (index === selected) return;
    setSelected(index);
    setStep(-1);
    if (started) play(films[index]);
  }

  function seek(time: number) {
    const video = videoRef.current;
    if (!video || !started || failed) {
      play(film, time);
      return;
    }
    video.currentTime = time;
    void video.play().catch(() => {});
  }

  return (
    <div className="q-demo-player" data-demo-started={started}>
      {films.length > 1 && (
        <fieldset className="q-demo-films">
          <legend className="sr-only">{labels.films}</legend>
          {films.map((item, index) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={index === selected}
              onClick={() => select(index)}
            >
              {item.label}
            </button>
          ))}
        </fieldset>
      )}
      <div className="q-demo-frame">
        {!started && (
          <>
            <Image
              key={film.key}
              className="q-demo-poster"
              src={film.poster}
              alt={film.alt}
              width={1920}
              height={1200}
              sizes="(max-width: 760px) calc(100vw - 36px), 1100px"
              fetchPriority="low"
            />
            <a className="q-demo-play" href={film.source} onClick={activate}>
              <span className="q-demo-play-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 12 14"
                  width="10"
                  height="12"
                  aria-hidden="true"
                >
                  <path d="M1 1L11 7L1 13Z" fill="currentColor" />
                </svg>
              </span>
              <span>{labels.play}</span>
              <span className="q-demo-play-time">{film.duration}</span>
            </a>
          </>
        )}
        {/* biome-ignore lint/a11y/useMediaCaption: This video has no audio; its localized steps are listed directly below it. */}
        <video
          ref={videoRef}
          hidden={!started}
          className="q-demo-video"
          controls={started}
          playsInline
          preload="none"
          width={1920}
          height={1200}
          poster={started ? film.poster : undefined}
          aria-label={film.alt}
          tabIndex={0}
          onTimeUpdate={(event) => {
            const time = event.currentTarget.currentTime + 0.05;
            setStep(film.steps.findLastIndex((item) => item.time <= time));
          }}
          onPlaying={() => setLoading(false)}
          onWaiting={() => setLoading(true)}
          onPause={() => setLoading(false)}
          onEnded={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setFailed(true);
          }}
        />
      </div>
      {loading && !failed && (
        <p className="q-demo-status sr-only" role="status">
          {labels.loading}
        </p>
      )}
      {failed && (
        <div className="q-demo-error">
          <p role="alert">{labels.error}</p>
          <div>
            <button type="button" onClick={() => play()}>
              {labels.retry}
            </button>
            <a href={film.source}>{labels.open}</a>
          </div>
        </div>
      )}
      <ol className="q-demo-steps">
        {film.steps.map((item, index) => (
          <li key={item.label}>
            <button
              type="button"
              aria-current={index === step ? "step" : undefined}
              onClick={() => seek(item.time)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
