"use client";

import GameBar from "@/components/game/GameBar";
import Result from "@/components/game/Result";
import Verdict from "@/components/game/Verdict";
import { actionClass, gameScreenClass } from "@/components/game/styles";
import VideoPanel from "@/components/youtube/VideoPanel";
import { findVideo, numberOnes } from "@/data";
import { YEAR_GENRE, YEARS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { removeStorage } from "@/lib/storage";
import { isFinished } from "@/lib/untimed";
import { useHydrated } from "@/lib/useHydrated";
import { useSavedRound } from "@/lib/useSavedRound";
import { readYouTubeConsent } from "@/lib/useYouTubeConsent";
import {
  exactCount,
  parseYearRound,
  pickYearSongs,
  yearPoints,
  yearScore,
} from "@/lib/yearRound";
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

export default function YearGame() {
  return useHydrated() ? <YearRound /> : <div className="min-h-svh" />;
}

function YearRound() {
  const [state, dispatch] = useSavedRound(STORAGE_KEY, parseYearRound, pickSongs);

  if (isFinished(state)) {
    return (
      <div className="min-h-svh bg-ground">
        <Result
          genre={YEAR_GENRE}
          score={yearScore(state)}
          correctCount={exactCount(state)}
          total={state.questions.length}
          onRestart={() => dispatch({ type: "restart", questions: pickSongs() })}
          onDone={() => removeStorage(STORAGE_KEY)}
        />
      </div>
    );
  }

  const song = state.questions[state.index];
  const guess = state.guesses[state.index];
  const answered = guess !== undefined;
  const points = answered ? yearPoints(guess, song.year) : 0;

  const video = usableVideo(song);

  let ground = "bg-ground";
  if (answered) ground = points > 0 ? "bg-lime" : "bg-blush";

  function yearColor(year: number) {
    if (!answered) return "bg-paper text-ink";
    if (year === song.year) return "bg-ink text-lime";
    return year === guess ? "bg-ground text-ink" : "bg-paper text-ink";
  }

  return (
    <div className={`min-h-svh ${ground}`}>
      <main className={gameScreenClass}>
        <GameBar
          progress={t.game.question(state.index + 1, state.questions.length)}
          score={t.game.points(yearScore(state))}
        />

        <VideoPanel
          prompt={t.year.prompt}
          song={song}
          videoId={video?.videoId}
          verdict={
            answered && (
              <Verdict
                title={
                  guess === song.year
                    ? t.year.exact
                    : t.year.off(Math.abs(guess - song.year))
                }
                detail={t.year.answer(song.year)}
                points={points}
              />
            )
          }
        />

        <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
          <div className="grid grid-cols-5 gap-2 tablet:gap-3">
            {YEARS.map((year) => (
              <button
                key={year}
                type="button"
                disabled={answered}
                onClick={() => dispatch({ type: "guess", guess: year })}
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
              : state.index === state.questions.length - 1
                ? t.game.result
                : t.game.next}
          </button>
        </div>
      </main>
    </div>
  );
}
