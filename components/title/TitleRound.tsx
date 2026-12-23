"use client";

import { useEffect, useMemo, useReducer } from "react";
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
import { TITLE_COUNTDOWN_SECONDS, TITLE_GENRE, TITLE_POINTS } from "@/lib/config";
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
import CountdownNumber from "./CountdownNumber";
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
  const { containerRef, hasPlayed, apiFailed, neverStarted, listen, stop } =
    useSongPlayer(firstRound.samples, handlers);

  const looksAway = phase === "countdown" || phase === "listening";
  const showsPlayer = phase === "warmup" || looksAway;
  useWakeLock(looksAway);

  const question = questions[index];
  const { videoId } = question.video;

  useEffect(() => {
    if (phase !== "countdown") return;

    const timer = window.setTimeout(() => {
      dispatch({ type: "listen" });
      listen(videoId);
    }, TITLE_COUNTDOWN_SECONDS * 1000);

    return () => window.clearTimeout(timer);
  }, [phase, listen, videoId]);

  const answered = phase === "answered";
  const selected = results[index];
  const isCorrect = answered && selected === question.correctAnswer;

  function markFor(option: string) {
    if (!answered) return null;
    if (option === question.correctAnswer) return isCorrect ? "correct" : "missed";
    return option === selected ? "wrong" : null;
  }

  function warmedUp() {
    stop();
    dispatch({ type: "warmedUp" });
  }

  function go() {
    unlock();
    dispatch({ type: "go" });
  }

  let ground = "bg-ground";
  if (answered) ground = isCorrect ? "bg-lime" : "bg-blush";

  const headings = {
    warmup: apiFailed ? t.title.apiFailed : t.title.warmup,
    ready: t.game.question(index + 1, questions.length),
    countdown: t.title.lookAway,
    listening: t.title.listening,
    choosing: t.title.choose,
    answered: "",
    failed: t.title.failed,
    finished: "",
  };
  const hints: Partial<Record<typeof phase, string>> = {
    warmup: apiFailed ? undefined : t.title.warmupHint,
    ready: t.title.readyHint,
    failed: neverStarted
      ? `${t.title.failedHint} ${t.title.tapPlay}`
      : t.title.failedHint,
  };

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

          <section
            className={`${panelClass} ${showsPlayer && phase !== "warmup" ? "wide:col-span-2" : ""}`}
          >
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
              {phase === "countdown" && (
                <CountdownNumber from={TITLE_COUNTDOWN_SECONDS} />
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
            className={`flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center ${looksAway ? "hidden" : ""}`}
          >
            {phase === "warmup" && apiFailed && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={actionClass}
              >
                {t.game.retry}
              </button>
            )}

            {phase === "warmup" && !apiFailed && (
              <button
                type="button"
                disabled={!hasPlayed}
                onClick={warmedUp}
                className={actionClass}
              >
                {t.title.warmedUp}
              </button>
            )}

            {phase === "ready" && (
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
