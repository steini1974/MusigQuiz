"use client";

import Link from "next/link";
import { useMemo, useReducer } from "react";
import { createGame, gameReducer } from "@/lib/game";
import { t } from "@/lib/i18n";
import type { Question } from "@/types";
import AnswerButton from "./AnswerButton";
import Countdown from "./Countdown";
import Result from "./Result";
import { useSnippet } from "./useSnippet";

const actionClass =
  "min-h-16 w-full short:min-h-12 bg-ink px-4 font-display text-[1.35rem] font-black text-paper disabled:text-blush tablet:min-h-22 tablet:text-3xl wide:short:text-xl";

export default function Game({
  genre,
  firstRound,
  newRound,
}: {
  genre: string;
  firstRound: Question[];
  newRound: () => Question[] | Promise<Question[]>;
}) {
  const [state, dispatch] = useReducer(gameReducer, firstRound, createGame);
  const { phase, selected, mediaFailed } = state;

  const question = state.questions[state.index];
  const isLast = state.index === state.questions.length - 1;

  const handlers = useMemo(
    () => ({
      onPlaying: () => dispatch({ type: "play" }),
      onTimeUp: () => dispatch({ type: "timeUp" }),
      onError: () => dispatch({ type: "mediaFailed" }),
    }),
    [],
  );
  const { audioRef, remaining, isPlaying, isInterrupted, play, resume, stop } =
    useSnippet(question.media, handlers);

  function start() {
    dispatch({ type: "load" });
    play();
  }

  function answer(option: string) {
    dispatch({ type: "answer", answer: option, remainingSeconds: stop() });
  }

  function next() {
    stop();
    dispatch({ type: "next" });

    // Direkt im Tipp weiterspielen, sonst blockiert das iPhone den Ton.
    if (!isLast) {
      dispatch({ type: "load" });
      play(state.questions[state.index + 1].media);
    }
  }

  async function restart() {
    const questions = await newRound();
    if (questions.length > 0) dispatch({ type: "restart", questions });
  }

  function markFor(option: string) {
    if (phase !== "answered") return null;
    if (option === question.correctAnswer)
      return option === selected ? "correct" : "missed";
    return option === selected ? "wrong" : null;
  }

  const answered = phase === "answered";
  const isCorrect = answered && selected === question.correctAnswer;
  const canAnswer = phase === "playing" || phase === "timeUp";

  let ground = "bg-ground";
  if (answered) ground = isCorrect ? "bg-lime" : "bg-blush";

  return (
    <div className={`min-h-svh ${ground}`}>
      <audio ref={audioRef} preload="auto" />

      {phase === "finished" ? (
        <Result
          genre={genre}
          score={state.score}
          correctCount={state.correctCount}
          total={state.questions.length}
          onRestart={restart}
        />
      ) : (
        <main className="screen gap-3 short:gap-2 short:py-2 tablet:gap-5 wide:grid wide:grid-cols-2 wide:grid-rows-[auto_1fr]">
          <div className="flex min-h-11 shrink-0 items-center justify-between font-bold tablet:text-xl wide:col-span-2">
            <Link href="/" className="flex min-h-11 items-center">
              {t.game.quit}
            </Link>
            <span>{t.game.question(state.index + 1, state.questions.length)}</span>
            <span>{t.game.points(state.score)}</span>
          </div>

          <Countdown
            phase={phase}
            remaining={
              phase === "ready" || phase === "loading"
                ? question.media.durationSeconds
                : remaining
            }
            duration={question.media.durationSeconds}
            isCorrect={isCorrect}
            points={state.points}
            correctAnswer={question.correctAnswer}
            detail={question.detail}
            mediaFailed={mediaFailed}
          />

          <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
            <div className="flex flex-col gap-2 tablet:gap-3">
              {question.answers.map((option) => (
                <AnswerButton
                  key={option}
                  text={option}
                  onClick={() => answer(option)}
                  disabled={!canAnswer}
                  mark={markFor(option)}
                />
              ))}
            </div>

            {answered ? (
              <button type="button" onClick={next} className={actionClass}>
                {isLast ? t.game.result : t.game.next}
              </button>
            ) : isPlaying && isInterrupted ? (
              <button type="button" onClick={resume} className={actionClass}>
                {t.game.resume}
              </button>
            ) : phase === "timeUp" ? (
              <button
                type="button"
                onClick={() => play()}
                disabled={isPlaying}
                className={actionClass}
              >
                {isPlaying ? t.game.playing : t.game.replay}
              </button>
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={phase !== "ready"}
                className={actionClass}
              >
                {phase === "loading"
                  ? t.game.loading
                  : phase === "playing"
                    ? t.game.playing
                    : mediaFailed
                      ? t.game.retry
                      : t.game.start}
              </button>
            )}

            {mediaFailed && (
              <button
                type="button"
                onClick={next}
                className="min-h-11 font-bold underline"
              >
                {t.game.skip}
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
