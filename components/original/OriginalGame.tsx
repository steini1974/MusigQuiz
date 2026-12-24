"use client";

import { flushSync } from "react-dom";
import AnswerButton from "@/components/game/AnswerButton";
import GameBar from "@/components/game/GameBar";
import Result from "@/components/game/Result";
import Verdict from "@/components/game/Verdict";
import { actionClass, gameScreenClass } from "@/components/game/styles";
import QuestionPanel from "@/components/song/QuestionPanel";
import { covers } from "@/data";
import { ORIGINAL_GENRE, ORIGINAL_POINTS } from "@/lib/config";
import { t } from "@/lib/i18n";
import {
  buildOriginalRound,
  originalCorrectCount,
  originalScore,
  parseOriginalRound,
} from "@/lib/originalRound";
import { removeStorage } from "@/lib/storage";
import { isFinished } from "@/lib/untimed";
import { useHydrated } from "@/lib/useHydrated";
import { useSavedRound } from "@/lib/useSavedRound";

const STORAGE_KEY = "beatrush.original";

function newQuestions() {
  return buildOriginalRound(covers);
}

export default function OriginalGame() {
  return useHydrated() ? <OriginalRound /> : <div className="min-h-svh" />;
}

function OriginalRound() {
  const [state, dispatch] = useSavedRound(STORAGE_KEY, parseOriginalRound, newQuestions);

  if (isFinished(state)) {
    return (
      <div className="min-h-svh bg-ground">
        <Result
          genre={ORIGINAL_GENRE}
          score={originalScore(state)}
          correctCount={originalCorrectCount(state)}
          total={state.questions.length}
          onRestart={() => dispatch({ type: "restart", questions: newQuestions() })}
          onDone={() => removeStorage(STORAGE_KEY)}
        />
      </div>
    );
  }

  const { cover, answers } = state.questions[state.index];
  const guess = state.guesses[state.index];
  const answered = guess !== undefined;
  const isCorrect = guess === cover.original;

  let ground = "bg-ground";
  if (answered) ground = isCorrect ? "bg-lime" : "bg-blush";

  function markFor(option: string) {
    if (!answered) return null;
    if (option === cover.original) return isCorrect ? "correct" : "missed";
    return option === guess ? "wrong" : null;
  }

  return (
    <div className={`min-h-svh ${ground}`}>
      <main className={gameScreenClass}>
        <GameBar
          progress={t.game.question(state.index + 1, state.questions.length)}
          score={t.game.points(originalScore(state))}
        />

        <QuestionPanel
          prompt={t.original.prompt}
          song={cover}
          videoId={cover.videoId}
          verdict={
            answered && (
              <Verdict
                title={isCorrect ? t.game.correct : t.original.wrong}
                detail={cover.note ?? t.original.answer(cover.original)}
                points={isCorrect ? ORIGINAL_POINTS : 0}
              />
            )
          }
        />

        <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
          <div className="flex flex-col gap-2 tablet:gap-3">
            {answers.map((option) => (
              <AnswerButton
                key={option}
                text={option}
                onClick={() => dispatch({ type: "guess", guess: option })}
                disabled={answered}
                mark={markFor(option)}
              />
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
              ? t.game.choose
              : state.index === state.questions.length - 1
                ? t.game.result
                : t.game.next}
          </button>
        </div>
      </main>
    </div>
  );
}
