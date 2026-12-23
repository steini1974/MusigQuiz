"use client";

import { useEffect, useReducer } from "react";
import GameBar from "@/components/game/GameBar";
import Result from "@/components/game/Result";
import {
  actionClass,
  compactTitleClass,
  gameScreenClass,
  panelClass,
  panelHeadingClass,
  secondaryActionClass,
} from "@/components/game/styles";
import YouTubeLink from "@/components/youtube/YouTubeLink";
import YouTubePlayer from "@/components/youtube/YouTubePlayer";
import { findVideo, numberOnes } from "@/data";
import { YEAR_GENRE, YEARS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import { useHydrated } from "@/lib/useHydrated";
import { readYouTubeConsent, useYouTubeConsent } from "@/lib/useYouTubeConsent";
import {
  createYearGame,
  exactCount,
  isFinished,
  parseYearGame,
  pickYearSongs,
  yearGameReducer,
  yearPoints,
  yearScore,
} from "@/lib/year/game";
import type { Hit } from "@/types";

const STORAGE_KEY = "beatrush.year";

/** Videos, deren Titel ein Jahr nennt, würden die Lösung verraten. */
function usableVideo(song: Hit) {
  const video = findVideo(song);

  return video?.showsYear ? undefined : video;
}

/** Nur wer den Player ablehnt, bekommt auch Songs ohne Video. */
function pickSongs() {
  const songs =
    readYouTubeConsent() === "declined"
      ? numberOnes
      : numberOnes.filter((song) => usableVideo(song));

  return pickYearSongs(songs);
}

function loadGame() {
  return parseYearGame(readStorage(STORAGE_KEY)) ?? createYearGame(pickSongs());
}

export default function YearGame() {
  return useHydrated() ? <YearRound /> : <div className="min-h-svh" />;
}

function YearRound() {
  const [state, dispatch] = useReducer(yearGameReducer, null, loadGame);
  const consent = useYouTubeConsent();

  // Der Wechsel zu YouTube kann die Seite beenden. Darum jeden Schritt speichern.
  useEffect(() => {
    writeStorage(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  if (isFinished(state)) {
    return (
      <div className="min-h-svh bg-ground">
        <Result
          genre={YEAR_GENRE}
          score={yearScore(state)}
          correctCount={exactCount(state)}
          total={state.songs.length}
          onRestart={() => dispatch({ type: "restart", songs: pickSongs() })}
          onDone={() => removeStorage(STORAGE_KEY)}
        />
      </div>
    );
  }

  const song = state.songs[state.index];
  const guess = state.guesses[state.index];
  const answered = guess !== undefined;
  const points = answered ? yearPoints(guess, song.year) : 0;

  const video = usableVideo(song);
  const showsPlayer = video !== undefined && consent !== "declined";

  let ground = "bg-ground";
  if (answered) ground = points > 0 ? "bg-lime" : "bg-blush";

  function yearColor(year: number) {
    if (!answered) return "bg-paper text-ink";
    if (year === song.year) return "bg-ink text-lime";
    return year === guess ? "bg-ground text-ink" : "bg-paper text-ink";
  }

  const verdict = answered && (
    <div className="flex items-center justify-between gap-4">
      <p className="leading-tight font-bold tablet:text-2xl">
        {guess === song.year ? t.year.exact : t.year.off(Math.abs(guess - song.year))}
        <br />
        {t.year.answer(song.year)}
      </p>
      <p
        className={`shrink-0 font-display text-5xl leading-none font-black whitespace-nowrap tablet:text-8xl ${
          points > 0 ? "text-lime" : "text-blush"
        }`}
      >
        +{points}
      </p>
    </div>
  );

  return (
    <div className={`min-h-svh ${ground}`}>
      <main className={gameScreenClass}>
        <GameBar
          progress={t.game.question(state.index + 1, state.songs.length)}
          score={t.game.points(yearScore(state))}
        />

        <section className={panelClass}>
          {/* Neben dem Player ist wenig Platz: Dort ersetzt die Auflösung die Frage. */}
          <div
            role="status"
            className={showsPlayer ? "min-h-15 tablet:min-h-24 wide:short:min-h-12" : ""}
          >
            {showsPlayer && answered ? (
              verdict
            ) : (
              <h1 className={panelHeadingClass}>{t.year.prompt}</h1>
            )}
          </div>

          <div className={showsPlayer ? compactTitleClass : ""}>
            <p
              className={`font-display leading-none font-black [font-stretch:62%] hyphens-auto break-words ${
                showsPlayer
                  ? "text-2xl tablet:text-5xl"
                  : "text-4xl short:text-3xl tablet:text-7xl wide:short:text-3xl"
              }`}
            >
              {song.title}
            </p>
            <p
              className={`leading-tight font-semibold ${
                showsPlayer
                  ? "mt-1 tablet:text-2xl wide:short:mt-0"
                  : "mt-2 text-lg tablet:text-3xl"
              }`}
            >
              {song.artist}
            </p>
          </div>

          {video && (
            <YouTubePlayer
              videoId={video.videoId}
              title={`${song.title}, ${song.artist}`}
            />
          )}
          {!showsPlayer && (
            <div role="status" className="min-h-18 short:min-h-14 tablet:min-h-24">
              {verdict}
            </div>
          )}
        </section>

        <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
          <YouTubeLink
            song={song}
            videoId={video?.videoId}
            className={secondaryActionClass}
          />

          <div className="grid grid-cols-5 gap-2 tablet:gap-3">
            {YEARS.map((year) => (
              <button
                key={year}
                type="button"
                disabled={answered}
                onClick={() => dispatch({ type: "guess", year })}
                className={`min-h-14 text-lg font-bold tabular-nums short:min-h-12 tablet:min-h-20 tablet:text-2xl ${yearColor(year)}`}
              >
                {year}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!answered}
            onClick={() => dispatch({ type: "next" })}
            className={actionClass}
          >
            {!answered
              ? t.year.choose
              : state.index === state.songs.length - 1
                ? t.game.result
                : t.game.next}
          </button>
        </div>
      </main>
    </div>
  );
}
