"use client";

import { useEffect, useRef, useState } from "react";

type AudioPlayerProps = {
  src: string;
  autoStopAfterSeconds?: number;
};

export default function AudioPlayer({
  src,
  autoStopAfterSeconds = 5,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  function stopAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setProgress(0);

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function playAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    audio.currentTime = 0;
    audio.play().catch(() => {});
    setIsPlaying(true);

    timerRef.current = window.setTimeout(() => {
      stopAudio();
    }, autoStopAfterSeconds * 1000);
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (!audio.duration) return;
      setProgress((audio.currentTime / audio.duration) * 100);
    };

    const handleEnded = () => {
      stopAudio();
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);

      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="rounded-3xl bg-black/20 p-5 border border-white/10">
      <audio ref={audioRef} src={src} preload="auto" />

      <div className="flex items-center gap-3">
        <button
          onClick={isPlaying ? stopAudio : playAudio}
          className="rounded-2xl bg-purple-600 px-5 py-3 font-bold hover:bg-purple-500 transition"
        >
          {isPlaying ? "Stop" : "Play Snippet"}
        </button>

        <div className="text-sm text-gray-300">
          {isPlaying ? "Spielt..." : "Bereit"}
        </div>
      </div>

      <div className="mt-4 h-2 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-purple-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}