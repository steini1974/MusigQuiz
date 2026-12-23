"use client";

import { useEffect, useRef, useState } from "react";
import { LOAD_TIMEOUT_MS } from "@/lib/config";
import type { AudioMedia } from "@/types";

export type ClockHandlers = {
  onPlaying: () => void;
  onTimeUp: () => void;
};

type SnippetHandlers = ClockHandlers & {
  onError: () => void;
};

function remainingOf(media: AudioMedia, audio: HTMLAudioElement): number {
  const elapsed = Math.max(0, audio.currentTime - media.startSeconds);

  return Math.max(0, media.durationSeconds - elapsed);
}

/**
 * Spielt einen Ausschnitt ab und misst die Restzeit an der Tonspur selbst.
 * Stockt der Ton, steht damit auch die Uhr still. Ohne Medium bleibt er stumm.
 */
export function useSnippet(media: AudioMedia | null, handlers: SnippetHandlers) {
  // Ein einziges Element für die ganze Runde: iOS erlaubt den Ton erst nach einem Tipp.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Zählt jeden Start und jeden eigenen Stopp. Ein Abbruch mit alter Nummer war gewollt.
  const attemptRef = useRef(0);
  const [remaining, setRemaining] = useState(media?.durationSeconds ?? 0);
  const [isPlaying, setIsPlaying] = useState(false);
  /** Von aussen angehalten, etwa durch einen Anruf. */
  const [isInterrupted, setIsInterrupted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;

    // Sperrbildschirm und Mediensteuerung sollen die Lösung nicht verraten.
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: "BeatRush" });
    }

    return () => audio?.pause();
  }, []);

  useEffect(() => {
    if (!isPlaying || !media) return;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const left = audio.ended ? 0 : remainingOf(media, audio);
      setRemaining(left);
      setIsInterrupted(audio.paused && left > 0);

      if (left === 0) {
        audio.pause();
        setIsPlaying(false);
        handlers.onTimeUp();
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPlaying, handlers, media]);

  async function play(source = media) {
    const audio = audioRef.current;
    if (!audio || !source) return;

    if (audio.getAttribute("src") !== source.url || audio.readyState < 2) {
      audio.src = source.url;
    }
    audio.currentTime = source.startSeconds;

    setRemaining(source.durationSeconds);

    const attempt = ++attemptRef.current;
    const timeout = window.setTimeout(() => {
      attemptRef.current++;
      audio.pause();
      handlers.onError();
    }, LOAD_TIMEOUT_MS);

    try {
      await audio.play();
      if (attempt !== attemptRef.current) return;
      // Manche Browser merken sich den Startpunkt erst, wenn die Datei geladen ist.
      if (audio.currentTime < source.startSeconds - 0.5) {
        audio.currentTime = source.startSeconds;
      }
      setIsInterrupted(false);
      setIsPlaying(true);
      handlers.onPlaying();
    } catch {
      if (attempt === attemptRef.current) handlers.onError();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function resume() {
    // Klappt es nicht, bleibt der Knopf stehen und lässt sich nochmals tippen.
    audioRef.current?.play().catch(() => {});
  }

  function stop() {
    attemptRef.current++;
    const audio = audioRef.current;
    const left = audio && media ? remainingOf(media, audio) : 0;

    audio?.pause();
    setIsPlaying(false);

    return left;
  }

  return { audioRef, remaining, isPlaying, isInterrupted, play, resume, stop };
}
