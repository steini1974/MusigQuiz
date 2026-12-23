"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { START_HINT_MS } from "@/lib/config";
import {
  loadYouTubeApi,
  LOAD_TIMEOUT_MS,
  STATE_PLAYING,
  type YouTubeApiPlayer,
} from "@/lib/youtubeApi";

type PlayerHandlers = {
  /** Das Video läuft an. */
  onPlaying?: () => void;
  onError?: () => void;
};

/**
 * Ein Player für ein ganzes Spiel. Das iPhone startet Ton nur, wenn der Player
 * schon geladen ist und der Befehl direkt aus einem Tipp kommt. Darum `play` und
 * `load` nie nach einem Timer oder `await` aufrufen, und nur bei sichtbarem Player.
 */
export function useYouTubePlayer(firstVideoId: string, handlers: PlayerHandlers = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubeApiPlayer | null>(null);
  const handlersRef = useRef(handlers);
  /** Gewünscht, während der Player noch lädt. */
  const waitingIdRef = useRef<string | null>(null);
  const hintTimerRef = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [hasStarted, setHasStarted] = useState(false);
  /** Der Browser startet nicht, jemand muss im Player auf Play tippen. */
  const [needsTap, setNeedsTap] = useState(false);
  // Der Player entsteht einmal, danach wechselt nur das Video.
  const [initialId] = useState(firstVideoId);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    let cancelled = false;
    let readyTimeout: number | undefined;
    const container = containerRef.current;

    loadYouTubeApi()
      .then((api) => {
        if (cancelled || !container) return;

        // YouTube ersetzt dieses Element. React darf es darum nicht kennen.
        const target = document.createElement("div");
        container.replaceChildren(target);

        // Ohne Netz meldet sich der Player nie, auch nicht mit einem Fehler.
        readyTimeout = window.setTimeout(() => setStatus("failed"), LOAD_TIMEOUT_MS);

        const player = new api.Player(target, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId: initialId,
          playerVars: { playsinline: 1, rel: 0, origin: window.location.origin },
          events: {
            onReady: () => {
              if (cancelled) return;

              window.clearTimeout(readyTimeout);
              playerRef.current = player;
              // Der Tipp ist vorbei, darum nur bereitlegen und nicht starten.
              if (waitingIdRef.current) player.cueVideoById(waitingIdRef.current);
              setStatus("ready");
            },
            onStateChange: ({ data }) => {
              if (data !== STATE_PLAYING) return;

              window.clearTimeout(hintTimerRef.current);
              setNeedsTap(false);
              // Ein Video kann verspätet starten, wenn der Player schon ausgeblendet ist.
              if (!container.offsetParent) return player.pauseVideo();

              setHasStarted(true);
              handlersRef.current.onPlaying?.();
            },
            onError: () => {
              window.clearTimeout(hintTimerRef.current);
              setNeedsTap(false);
              handlersRef.current.onError?.();
            },
            onAutoplayBlocked: () => setNeedsTap(true),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(readyTimeout);
      window.clearTimeout(hintTimerRef.current);
      playerRef.current?.destroy();
      playerRef.current = null;
      container?.replaceChildren();
    };
  }, [initialId]);

  const expectStart = useCallback(() => {
    window.clearTimeout(hintTimerRef.current);
    setNeedsTap(false);
    hintTimerRef.current = window.setTimeout(() => setNeedsTap(true), START_HINT_MS);
  }, []);

  const controls = useMemo(
    () => ({
      /** Startet das geladene Video. */
      play() {
        if (!playerRef.current) return;

        playerRef.current.playVideo();
        expectStart();
      },
      /** Wechselt das Video und startet es. */
      load(videoId: string, startSeconds = 0) {
        const player = playerRef.current;
        if (!player) {
          waitingIdRef.current = videoId;
          return;
        }

        player.loadVideoById({ videoId, startSeconds });
        expectStart();
      },
      /** Wechselt das Video, ohne es zu starten. */
      cue(videoId: string) {
        window.clearTimeout(hintTimerRef.current);
        setNeedsTap(false);
        setHasStarted(false);
        if (playerRef.current) playerRef.current.cueVideoById(videoId);
        else waitingIdRef.current = videoId;
      },
      pause() {
        window.clearTimeout(hintTimerRef.current);
        setNeedsTap(false);
        playerRef.current?.pauseVideo();
      },
      currentTime: () => playerRef.current?.getCurrentTime() ?? 0,
    }),
    [expectStart],
  );

  return { containerRef, status, hasStarted, needsTap, controls };
}
