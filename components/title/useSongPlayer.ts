"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useYouTubePlayer } from "@/components/youtube/useYouTubePlayer";
import { TITLE_START_SECONDS } from "@/lib/config";
import { startListening, trackListening } from "@/lib/listening";
import type { SongVideo } from "@/types";

type SongHandlers = {
  onHeard: () => void;
  onFailed: () => void;
};

/**
 * Spielt ein Probelied und danach die Ausschnitte. Die gehörte Zeit folgt dem
 * Video selbst, darum zählen Laden und Werbung nicht mit.
 */
export function useSongPlayer(samples: SongVideo[], { onHeard, onFailed }: SongHandlers) {
  const isListeningRef = useRef(false);
  /** Der geladene Song ist seit dem Laden angelaufen. */
  const hasStartedRef = useRef(false);
  const sampleRef = useRef(0);
  const [isListening, setIsListening] = useState(false);
  const [samplesFailed, setSamplesFailed] = useState(false);

  // Erst nach dem Player bekannt, die Antworten auf seine Meldungen brauchen beide.
  const stopRef = useRef<() => void>(() => {});
  const cueRef = useRef<(videoId: string) => void>(() => {});

  const { containerRef, status, hasStarted, needsTap, controls } = useYouTubePlayer(
    samples[0].videoId,
    {
      onPlaying: () => {
        hasStartedRef.current = true;
      },
      onError: () => {
        if (isListeningRef.current) {
          stopRef.current();
          onFailed();
          return;
        }

        // Ein gesperrtes Probelied darf das Spiel nicht aufhalten.
        sampleRef.current++;
        const next = samples[sampleRef.current];
        if (next) cueRef.current(next.videoId);
        else setSamplesFailed(true);
      },
    },
  );

  const stop = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    controls.pause();
  }, [controls]);

  useEffect(() => {
    stopRef.current = stop;
    cueRef.current = controls.cue;
  }, [stop, controls]);

  useEffect(() => {
    if (!isListening) return;

    let listening = startListening(performance.now());

    const timer = window.setInterval(() => {
      const step = trackListening(
        listening,
        controls.currentTime(),
        hasStartedRef.current,
        performance.now(),
      );
      listening = step.listening;
      if (step.result === "running") return;

      stop();
      if (step.result === "heard") onHeard();
      else onFailed();
    }, 200);

    return () => window.clearInterval(timer);
  }, [isListening, stop, controls, onHeard, onFailed]);

  /** Direkt im Tipp aufrufen, siehe `useYouTubePlayer`. */
  const listen = useCallback(
    (videoId: string) => {
      isListeningRef.current = true;
      hasStartedRef.current = false;
      setIsListening(true);
      controls.load(videoId, TITLE_START_SECONDS);
    },
    [controls],
  );

  return {
    containerRef,
    isReady: status === "ready",
    hasFailed: status === "failed" || samplesFailed,
    hasStarted,
    needsTap,
    playSample: controls.play,
    listen,
  };
}
