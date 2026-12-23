"use client";

import { useEffect, useMemo, useReducer } from "react";
import { flushSync } from "react-dom";
import AnswerButton from "@/components/game/AnswerButton";
import GameBar from "@/components/game/GameBar";
import Result from "@/components/game/Result";
import TapGuard from "@/components/game/TapGuard";
import Verdict from "@/components/game/Verdict";
import {
  actionClass,
  gameScreenClass,
  panelClass,
  panelHeadingClass,
  secondaryActionClass,
} from "@/components/game/styles";
import { hits, videos } from "@/data";
import { TITLE_GENRE, TITLE_POINTS } from "@/lib/config";
import { t } from "@/lib/i18n";
import {
  buildTitleRound,
  createTitleGame,
  titleCorrectCount,
  titleGameReducer,
  titlePlayedCount,
  titleScore,
  type TitleRound as Round,
} from "@/lib/titleGame";
import SongList from "./SongList";
import { useSignal } from "./useSignal";
import { useSongPlayer } from "./useSongPlayer";
import { useWakeLock } from "./useWakeLock";

export default function TitleRound({ firstRound }: { firstRound: Round }) {
  const [state, dispatch] = useReducer(titleGameReducer, firstRound, createTitleGame);
  const { phase, index, questions, results } = state;
  const { unlock, signal } = useSignal();

  const handlers = useMemo(
    () => ({
      onHeard: () => {
        signal();
        dispatch({ type: "heard" });
      },
      onFailed: () => {
        signal();
        dispatch({ type: "failed" });
      },
    }),
    [signal],
  );
  const { containerRef, isReady, hasFailed, hasStarted, needsTap, playSample, listen } =
    useSongPlayer(firstRound.samples, handlers);

  const isListening = phase === "listening";
  // Vor «Los» zeigt der Player noch das Probelied oder den letzten Song.
  const showsPlayer = phase === "warmup" || phase === "ready" || isListening;
  const isWarmup = phase === "warmup" && !hasFailed;
  useWakeLock(isListening);

  // Wer die Augen zu hat, soll merken, dass der Song nicht von selbst startet.
  const isWaiting = isListening && needsTap;
  useEffect(() => {
    if (isWaiting) signal();
  }, [isWaiting, signal]);

  const question = questions[index];

  const answered = phase === "answered";
  const selected = results[index];
  const isCorrect = answered && selected === question.correctAnswer;

  function markFor(option: string) {
    if (!answered) return null;
    if (option === question.correctAnswer) return isCorrect ? "correct" : "missed";
    return option === selected ? "wrong" : null;
  }

  function go() {
    unlock();
    // Ein Player darf erst starten, wenn er zu sehen ist.
    flushSync(() => dispatch({ type: "go" }));
    window.scrollTo({ top: 0 });
    listen(question.video.videoId);
  }

  let ground = "bg-ground";
  if (answered) ground = isCorrect ? "bg-lime" : "bg-blush";

  const questionHeading = t.game.question(index + 1, questions.length);
  const warmupHeading = hasStarted ? questionHeading : t.title.warmup;
  const headings = {
    warmup: hasFailed ? t.title.apiFailed : warmupHeading,
    ready: questionHeading,
    listening: needsTap ? t.youtube.tapPlay : t.title.lookAway,
    choosing: t.title.choose,
    answered: "",
    failed: t.title.failed,
    finished: "",
  };
  const hints: Partial<Record<typeof phase, string>> = {
    ready: t.title.readyHint,
    failed: t.title.failedHint,
  };

  if (isWarmup) hints.warmup = hasStarted ? t.title.readyHint : t.title.warmupHint;

  return (
    <div className={`min-h-svh ${ground}`}>
      {phase === "finished" && (
        <Result
          genre={TITLE_GENRE}
          score={titleScore(state)}
          correctCount={titleCorrectCount(state)}
          total={titlePlayedCount(state)}
          onRestart={() =>
            dispatch({ type: "restart", round: buildTitleRound(videos, hits) })
          }
        >
          <SongList questions={questions} results={results} />
        </Result>
      )}

      {/* Der Player bleibt die ganze Zeit derselbe, sonst sperrt das iPhone den Ton. */}
      <TapGuard screen={`${index} ${phase}`}>
        <main className={phase === "finished" ? "hidden" : gameScreenClass}>
          <GameBar
            progress={t.game.question(index + 1, questions.length)}
            score={t.game.points(titleScore(state))}
          />

          <section className={`${panelClass} ${isListening ? "wide:col-span-2" : ""}`}>
            <div role="status" className="flex items-center justify-between gap-4">
              {answered ? (
                <div className="grow">
                  <Verdict
                    title={isCorrect ? t.game.correct : t.game.wrong}
                    detail={question.correctAnswer}
                    points={isCorrect ? TITLE_POINTS : 0}
                  />
                </div>
              ) : (
                <h1 className={panelHeadingClass}>{headings[phase]}</h1>
              )}
            </div>

            {hints[phase] && (
              <p className="text-lg leading-snug font-semibold tablet:text-3xl">
                {hints[phase]}
              </p>
            )}

            <div
              ref={containerRef}
              className={
                showsPlayer
                  ? "mx-auto aspect-video min-h-[200px] w-full shrink-0 bg-ink-soft tablet:max-w-[90svh] wide:short:max-w-[356px]"
                  : "hidden"
              }
            />
          </section>

          <div
            className={`flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center ${isListening ? "hidden" : ""}`}
          >
            {phase === "warmup" && hasFailed && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={actionClass}
              >
                {t.game.retry}
              </button>
            )}

            {isWarmup && !hasStarted && (
              <button
                type="button"
                disabled={!isReady}
                onClick={playSample}
                className={actionClass}
              >
                {needsTap ? t.youtube.tapPlay : t.title.playSample}
              </button>
            )}

            {((isWarmup && hasStarted) || phase === "ready") && (
              <button type="button" onClick={go} className={actionClass}>
                {t.title.go}
              </button>
            )}

            {phase === "failed" && (
              <>
                <button type="button" onClick={go} className={actionClass}>
                  {t.game.retry}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: "skip" })}
                  className={secondaryActionClass}
                >
                  {t.title.skip}
                </button>
              </>
            )}

            {(phase === "choosing" || answered) && (
              <>
                <div className="flex flex-col gap-2 tablet:gap-3">
                  {question.answers.map((option) => (
                    <AnswerButton
                      key={option}
                      text={option}
                      onClick={() => dispatch({ type: "answer", answer: option })}
                      disabled={answered}
                      mark={markFor(option)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  disabled={!answered}
                  onClick={() => dispatch({ type: "next" })}
                  className={actionClass}
                >
                  {!answered
                    ? t.game.choose
                    : index === questions.length - 1
                      ? t.game.result
                      : t.game.next}
                </button>
              </>
            )}
          </div>
        </main>
      </TapGuard>
    </div>
  );
}
