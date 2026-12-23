"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TITLE_LISTEN_SECONDS, TITLE_STALL_MS, TITLE_START_SECONDS } from "@/lib/config";
import type { SongVideo } from "@/types";
import { loadYouTubeApi, STATE_PLAYING, type YouTubeApiPlayer } from "@/lib/youtubeApi";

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
  const handlersRef = useRef(handlers);
  /** Das Probelied ist mindestens einmal gelaufen. */
  const [hasPlayed, setHasPlayed] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  // Der Player entsteht einmal. Eine neue Runde lädt nur andere Videos hinein.
  const [sampleIds] = useState(() => samples.map(({ videoId }) => videoId));

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const stop = useCallback(() => {
    isListeningRef.current = false;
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

    loadYouTubeApi()
      .then((api) => {
        if (cancelled || !container) return;

        // YouTube ersetzt dieses Element. React darf es darum nicht kennen.
        const target = document.createElement("div");
        container.append(target);

        const player = new api.Player(target, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId: sampleIds[0],
          playerVars: { playsinline: 1, rel: 0, origin: window.location.origin },
          events: {
            onReady: () => {
              if (!cancelled) playerRef.current = player;
            },
            onStateChange: ({ data }) => {
              if (data === STATE_PLAYING) setHasPlayed(true);
            },
            onError: () => {
              if (isListeningRef.current) return fail();

              // Ein gesperrtes Probelied darf das Spiel nicht aufhalten.
              sample++;
              if (sample < sampleIds.length) player.cueVideoById(sampleIds[sample]);
              else setApiFailed(true);
            },
            onAutoplayBlocked: fail,
          },
        });
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      container?.replaceChildren();
    };
  }, [sampleIds, fail]);

  useEffect(() => {
    if (!isListening) return;

    let lastTime = -1;
    let movedAt = performance.now();

    const timer = window.setInterval(() => {
      const time = playerRef.current?.getCurrentTime() ?? 0;

      if (time !== lastTime) {
        lastTime = time;
        movedAt = performance.now();
      }

      if (time >= TITLE_START_SECONDS + TITLE_LISTEN_SECONDS) {
        stop();
        handlersRef.current.onHeard();
      } else if (performance.now() - movedAt > TITLE_STALL_MS) {
        fail();
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [isListening, stop, fail]);

  const listen = useCallback((videoId: string) => {
    const player = playerRef.current;
    if (!player) return handlersRef.current.onFailed();

    isListeningRef.current = true;
    setIsListening(true);
    player.loadVideoById({ videoId, startSeconds: TITLE_START_SECONDS });
  }, []);

  return { containerRef, hasPlayed, apiFailed, listen, stop };
}
