"use client";

import { flushSync } from "react-dom";
import GameBar from "@/components/game/GameBar";
import Result from "@/components/game/Result";
import Verdict from "@/components/game/Verdict";
import { actionClass, gameScreenClass } from "@/components/game/styles";
import QuestionPanel from "@/components/song/QuestionPanel";
import { findYearSafeVideo, numberOnes } from "@/data";
import {
  pickGameSongs,
  useOwnTracks,
  type OwnTracks,
} from "@/lib/collection/useOwnTracks";
import { QUESTIONS_PER_ROUND, YEAR_GENRE, YEARS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { removeStorage } from "@/lib/storage";
import { isFinished } from "@/lib/untimed";
import { useSavedRound } from "@/lib/useSavedRound";
import { exactCount, parseYearRound, yearPoints, yearScore } from "@/lib/yearRound";

const STORAGE_KEY = "beatrush.year";

export default function YearGame() {
  const tracks = useOwnTracks(numberOnes);

  return tracks ? <YearRound tracks={tracks} /> : <div className="min-h-svh" />;
}

function YearRound({ tracks }: { tracks: OwnTracks }) {
  const pickSongs = () =>
    pickGameSongs(numberOnes, tracks, findYearSafeVideo).slice(0, QUESTIONS_PER_ROUND);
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

  const video = findYearSafeVideo(song);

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

        <QuestionPanel
          prompt={t.year.prompt}
          song={song}
          videoId={video?.videoId}
          ownUrl={tracks.urlOf(song)}
          onOwnError={() => tracks.drop(song)}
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
            // Der nächste Song startet noch im Tipp, sonst sperrt das iPhone den Ton.
            onClick={() => flushSync(() => dispatch({ type: "next" }))}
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
