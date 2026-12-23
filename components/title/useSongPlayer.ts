"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TITLE_START_SECONDS } from "@/lib/config";
import { startListening, trackListening } from "@/lib/listening";
import type { SongVideo } from "@/types";
import {
  LOAD_TIMEOUT_MS,
  loadYouTubeApi,
  STATE_PLAYING,
  type YouTubeApiPlayer,
} from "@/lib/youtubeApi";

type SongHandlers = {
  onHeard: () => void;
  onFailed: () => void;
};

/**
 * Steuert den Player über die Schnittstelle von YouTube. Die gehörte Zeit folgt
 * dem Video selbst, darum zählen Laden und Werbung nicht mit.
 */
export function useSongPlayer(samples: SongVideo[], handlers: SongHandlers) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubeApiPlayer | null>(null);
  const isListeningRef = useRef(false);
  /** Nur beim Probelied und beim Hören darf etwas laufen. */
  const mayPlayRef = useRef(true);
  /** Der geladene Song ist seit dem Laden angelaufen. */
  const hasStartedRef = useRef(false);
  const handlersRef = useRef(handlers);
  /** Das Probelied ist mindestens einmal gelaufen. */
  const [hasPlayed, setHasPlayed] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [neverStarted, setNeverStarted] = useState(false);
  // Der Player entsteht einmal. Eine neue Runde lädt nur andere Videos hinein.
  const [sampleIds] = useState(() => samples.map(({ videoId }) => videoId));

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const stop = useCallback(() => {
    isListeningRef.current = false;
    mayPlayRef.current = false;
    setIsListening(false);
    playerRef.current?.pauseVideo();
  }, []);

  const fail = useCallback(() => {
    if (!isListeningRef.current) return;

    stop();
    handlersRef.current.onFailed();
  }, [stop]);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    let sample = 0;
    let readyTimeout: number | undefined;

    loadYouTubeApi()
      .then((api) => {
        if (cancelled || !container) return;

        // YouTube ersetzt dieses Element. React darf es darum nicht kennen.
        const target = document.createElement("div");
        container.append(target);

        // Ohne Netz meldet sich der Player nie, auch nicht mit einem Fehler.
        readyTimeout = window.setTimeout(() => setApiFailed(true), LOAD_TIMEOUT_MS);

        const player = new api.Player(target, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId: sampleIds[0],
          playerVars: { playsinline: 1, rel: 0, origin: window.location.origin },
          events: {
            onReady: () => {
              if (cancelled) return;

              window.clearTimeout(readyTimeout);
              playerRef.current = player;
              setApiFailed(false);
            },
            onStateChange: ({ data }) => {
              if (data !== STATE_PLAYING) return;

              // Ein Song kann nach dem Stoppen noch verspätet starten.
              if (!mayPlayRef.current) return player.pauseVideo();

              hasStartedRef.current = true;
              setHasPlayed(true);
            },
            onError: () => {
              if (isListeningRef.current) return fail();

              // Ein gesperrtes Probelied darf das Spiel nicht aufhalten.
              sample++;
              if (sample < sampleIds.length) player.cueVideoById(sampleIds[sample]);
              else setApiFailed(true);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(readyTimeout);
      playerRef.current?.destroy();
      playerRef.current = null;
      container?.replaceChildren();
    };
  }, [sampleIds, fail]);

  useEffect(() => {
    if (!isListening) return;

    let listening = startListening(performance.now());

    const timer = window.setInterval(() => {
      const time = playerRef.current?.getCurrentTime() ?? 0;

      const step = trackListening(
        listening,
        time,
        hasStartedRef.current,
        performance.now(),
      );
      listening = step.listening;

      if (step.result === "heard") {
        stop();
        handlersRef.current.onHeard();
      } else if (step.result !== "running") {
        setNeverStarted(step.result === "neverStarted");
        fail();
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [isListening, stop, fail]);

  const listen = useCallback((videoId: string) => {
    const player = playerRef.current;
    if (!player) return handlersRef.current.onFailed();

    isListeningRef.current = true;
    mayPlayRef.current = true;
    hasStartedRef.current = false;
    setNeverStarted(false);
    setIsListening(true);
    player.loadVideoById({ videoId, startSeconds: TITLE_START_SECONDS });
  }, []);

  return { containerRef, hasPlayed, apiFailed, neverStarted, listen, stop };
}
