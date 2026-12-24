"use client";

import { useEffect, useReducer } from "react";
import { flushSync } from "react-dom";
import GameBar from "@/components/game/GameBar";
import TapGuard from "@/components/game/TapGuard";
import { actionClass, gameScreenClass } from "@/components/game/styles";
import QuestionPanel from "@/components/song/QuestionPanel";
import { findYearSafeVideo, numberOnes } from "@/data";
import {
  pickGameSongs,
  useOwnTracks,
  type OwnTracks,
} from "@/lib/collection/useOwnTracks";
import { TIMELINE_MISTAKES } from "@/lib/config";
import { t } from "@/lib/i18n";
import { readStorage, writeStorage } from "@/lib/storage";
import {
  createTimeline,
  isTimelineOver,
  parseTimeline,
  timelineReducer,
  timelineScore,
} from "@/lib/timeline";
import TimelineList from "./TimelineList";
import TimelineResult from "./TimelineResult";

const STORAGE_KEY = "beatrush.timeline";

export default function TimelineGame() {
  const tracks = useOwnTracks(numberOnes);

  return tracks ? <Timeline tracks={tracks} /> : <div className="min-h-svh" />;
}

function Timeline({ tracks }: { tracks: OwnTracks }) {
  const pickSongs = () => pickGameSongs(numberOnes, tracks, findYearSafeVideo);
  const [state, dispatch] = useReducer(
    timelineReducer,
    null,
    () => parseTimeline(readStorage(STORAGE_KEY)) ?? createTimeline(pickSongs()),
  );
  const { placed, queue, mistakes, isCorrect } = state;

  // Der Wechsel zu YouTube kann die Seite beenden. Darum jeden Schritt speichern.
  useEffect(() => {
    writeStorage(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Der letzte Song bleibt zu sehen, bis jemand weitertippt.
  if (isTimelineOver(state) && isCorrect === null) {
    return (
      <TapGuard screen="result">
        <TimelineResult
          state={state}
          onRestart={() => dispatch({ type: "restart", songs: pickSongs() })}
        />
      </TapGuard>
    );
  }

  function place(position: number) {
    dispatch({ type: "place", position });
    // Bei einem langen Zeitstrahl steht die Auflösung sonst ausserhalb des Bildes.
    window.scrollTo({ top: 0 });
  }

  const song = queue[0];
  const answered = isCorrect !== null;

  let ground = "bg-ground";
  if (answered) ground = isCorrect ? "bg-lime" : "bg-blush";

  return (
    <div className={`min-h-svh ${ground}`}>
      <TapGuard screen={`${song.title} ${answered}`}>
        <main className={gameScreenClass}>
          <GameBar
            progress={t.timeline.score(timelineScore(state))}
            score={t.timeline.mistakes(mistakes, TIMELINE_MISTAKES)}
          />

          <QuestionPanel
            // Im Querformat bleibt der Player stehen, auch wenn die Liste wächst.
            className="wide:sticky wide:top-2 wide:self-start"
            prompt={t.timeline.prompt}
            song={song}
            videoId={findYearSafeVideo(song)?.videoId}
            ownUrl={tracks.urlOf(song)}
            onOwnError={() => tracks.drop(song)}
            verdict={
              answered && (
                <p className="leading-tight font-bold tablet:text-2xl">
                  {isCorrect ? t.timeline.correct : t.timeline.wrong}
                  <br />
                  {t.year.answer(song.year)}
                </p>
              )
            }
          />

          <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5">
            {answered ? (
              <button
                type="button"
                // Der nächste Song startet noch im Tipp, sonst sperrt das iPhone den Ton.
                onClick={() => flushSync(() => dispatch({ type: "next" }))}
                className={actionClass}
              >
                {mistakes >= TIMELINE_MISTAKES || queue.length === 1
                  ? t.game.result
                  : t.timeline.next}
              </button>
            ) : (
              <p className="leading-tight font-semibold tablet:text-xl">
                {t.timeline.promptHint}
              </p>
            )}

            <TimelineList
              placed={placed}
              newest={isCorrect ? song : null}
              onPlace={answered ? null : place}
            />
          </div>
        </main>
      </TapGuard>
    </div>
  );
}
