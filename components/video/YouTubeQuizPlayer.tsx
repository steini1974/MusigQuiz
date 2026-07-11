"use client";

import { useEffect, useRef, useState } from "react";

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
  const [src, setSrc] = useState<string | null>(null);
  const [status, setStatus] = useState("Bereit");
  const [error, setError] = useState<string | null>(null);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearStopTimer() {
    if (stopTimerRef.current !== null) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }

  function stopVideo() {
    clearStopTimer();
    setSrc(null);
    setStatus("Gestoppt");
    onFinished?.();
  }

  function startVideo() {
    try {
      clearStopTimer();
      setError(null);

      const params = new URLSearchParams({
        autoplay: "1",
        controls: "1",
        playsinline: "1",
        rel: "0",
        start: String(startSeconds),
        end: String(endSeconds),
      });

      if (muted) {
        params.set("mute", "1");
      }

      setSrc(`https://www.youtube.com/embed/${videoId}?${params.toString()}`);
      setStatus(muted ? "Video läuft stumm ..." : "Video läuft ...");

      const durationMs = Math.max(1, endSeconds - startSeconds) * 1000;

      stopTimerRef.current = setTimeout(() => {
        stopVideo();
      }, durationMs);
    } catch {
      setError("Video konnte nicht gestartet werden.");
      setStatus("Fehler");
    }
  }

  useEffect(() => {
    return () => {
      clearStopTimer();
    };
  }, []);

  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
      <div className="aspect-video min-h-[200px] w-full overflow-hidden rounded-2xl bg-black">
        {src ? (
          <iframe
            width="100%"
            height="100%"
            src={src}
            title="YouTube Quiz Player"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">
            Noch kein Video gestartet
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={src ? stopVideo : startVideo}
          className="rounded-2xl bg-purple-600 px-5 py-3 font-bold transition hover:bg-purple-500"
        >
          {src ? "Ausschnitt stoppen" : "Ausschnitt starten"}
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