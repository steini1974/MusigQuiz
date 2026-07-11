"use client";

import { useEffect, useRef, useState } from "react";

type YouTubePlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
};

type YouTubePlayerEvent = {
  target: YouTubePlayer;
};

type YouTubePlayerStateEvent = YouTubePlayerEvent & {
  data: number;
};

type YouTubeApi = {
  Player: new (
    element: HTMLElement,
    options: {
      width: string;
      height: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady: (event: YouTubePlayerEvent) => void;
        onStateChange: (event: YouTubePlayerStateEvent) => void;
        onError: (event: unknown) => void;
      };
    }
  ) => YouTubePlayer;

  PlayerState: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<YouTubeApi> | null = null;

function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error("YouTube Player API konnte nicht geladen werden."));
    }, 10_000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);

      if (window.YT) {
        resolve(window.YT);
      } else {
        reject(new Error("YouTube Player API ist nicht verfügbar."));
      }
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    if (!existingScript) {
      const script = document.createElement("script");

      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;

      script.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error("YouTube Player API konnte nicht geladen werden."));
      };

      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

type YouTubeQuizPlayerProps = {
  videoId: string;
  startSeconds: number;
  endSeconds: number;
  muted?: boolean;
  onFinished?: () => void;
};

export default function YouTubeQuizPlayer({
  videoId,
  startSeconds,
  endSeconds,
  muted = true,
  onFinished,
}: YouTubeQuizPlayerProps) {
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const onFinishedRef = useRef(onFinished);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Video wird geladen ...");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    let disposed = false;
    let createdPlayer: YouTubePlayer | null = null;

    function clearStopTimer() {
      if (stopTimerRef.current !== null) {
        window.clearTimeout(stopTimerRef.current);
        stopTimerRef.current = null;
      }
    }

    loadYouTubeApi()
      .then((youtube) => {
        if (disposed || !playerContainerRef.current) {
          return;
        }

        createdPlayer = new youtube.Player(playerContainerRef.current, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            autoplay: 0,
            controls: 1,
            playsinline: 1,
            rel: 0,
            start: startSeconds,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              playerRef.current = event.target;

              if (muted) {
                event.target.mute();
              } else {
                event.target.unMute();
              }

              event.target.seekTo(startSeconds, true);

              setIsReady(true);
              setStatus("Bereit");
            },

            onStateChange: (event) => {
              clearStopTimer();

              if (event.data === youtube.PlayerState.PLAYING) {
                setIsPlaying(true);
                setStatus(muted ? "Stummes Video läuft ..." : "Video läuft ...");

                const durationSeconds = Math.max(
                  1,
                  endSeconds - startSeconds
                );

                stopTimerRef.current = window.setTimeout(() => {
                  event.target.pauseVideo();
                  event.target.seekTo(startSeconds, true);

                  setIsPlaying(false);
                  setStatus("Ausschnitt beendet");

                  onFinishedRef.current?.();
                }, durationSeconds * 1000);
              }

              if (
                event.data === youtube.PlayerState.PAUSED ||
                event.data === youtube.PlayerState.ENDED
              ) {
                setIsPlaying(false);
              }
            },

            onError: () => {
              setError(
                "Dieses Video konnte nicht eingebettet oder abgespielt werden."
              );
              setStatus("Fehler");
            },
          },
        });

        playerRef.current = createdPlayer;
      })
      .catch((loadError: unknown) => {
        const message =
          loadError instanceof Error
            ? loadError.message
            : "YouTube Player konnte nicht geladen werden.";

        setError(message);
        setStatus("Fehler");
      });

    return () => {
      disposed = true;
      clearStopTimer();

      createdPlayer?.destroy();
      playerRef.current = null;
    };
  }, [videoId, startSeconds, endSeconds, muted]);

  function clearStopTimer() {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }

  function playSnippet() {
    const player = playerRef.current;

    if (!player || !isReady) {
      return;
    }

    clearStopTimer();

    if (muted) {
      player.mute();
    } else {
      player.unMute();
    }

    player.seekTo(startSeconds, true);
    player.playVideo();
  }

  function stopSnippet() {
    const player = playerRef.current;

    if (!player) {
      return;
    }

    clearStopTimer();

    player.pauseVideo();
    player.seekTo(startSeconds, true);

    setIsPlaying(false);
    setStatus("Gestoppt");
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
      <div className="aspect-video min-h-[200px] w-full overflow-hidden rounded-2xl bg-black">
        <div ref={playerContainerRef} className="h-full w-full" />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={isPlaying ? stopSnippet : playSnippet}
          disabled={!isReady || Boolean(error)}
          className="rounded-2xl bg-purple-600 px-5 py-3 font-bold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPlaying ? "Ausschnitt stoppen" : "Ausschnitt starten"}
        </button>

        <span className="text-sm text-gray-300">{status}</span>
      </div>

      {error && (
        <p className="mt-3 rounded-xl bg-red-950/60 p-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}