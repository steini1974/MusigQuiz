"use client";

import { useMemo, useReducer } from "react";
import { createGame, gameReducer } from "@/lib/game";
import { t } from "@/lib/i18n";
import type { Media, Question } from "@/types";
import AnswerButton from "./AnswerButton";
import Countdown from "./Countdown";
import GameBar from "./GameBar";
import Result from "./Result";
import { actionClass, gameScreenClass } from "./styles";
import { useSilentClock } from "./useSilentClock";
import { useSnippet } from "./useSnippet";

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
  const { media } = question;
  const isSilent = media.type === "emoji";
  const clock = useSilentClock(media.durationSeconds, handlers);
  const { audioRef, isPlaying, isInterrupted, resume, ...snippet } = useSnippet(
    media.type === "audio" ? media : null,
    handlers,
  );
  const remaining = isSilent ? clock.remaining : snippet.remaining;

  function play(source: Media = media) {
    if (source.type === "audio") snippet.play(source);
    else clock.start();
  }

  function stop() {
    return isSilent ? clock.stop() : snippet.stop();
  }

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
        <main className={gameScreenClass}>
          <GameBar
            progress={t.game.question(state.index + 1, state.questions.length)}
            score={t.game.points(state.score)}
          />

          <Countdown
            phase={phase}
            remaining={
              phase === "ready" || phase === "loading"
                ? media.durationSeconds
                : remaining
            }
            duration={media.durationSeconds}
            emoji={media.type === "emoji" ? media.emoji : null}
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
            ) : isSilent && canAnswer ? (
              <button type="button" disabled className={actionClass}>
                {t.game.choose}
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
                      : isSilent
                        ? t.game.startSilent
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
