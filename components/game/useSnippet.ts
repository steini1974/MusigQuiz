"use client";

import { useEffect, useRef, useState } from "react";
import { LOAD_TIMEOUT_MS } from "@/lib/config";
import type { Media } from "@/types";

type SnippetHandlers = {
  onPlaying: () => void;
  onTimeUp: () => void;
  onError: () => void;
};

/**
 * Spielt einen Ausschnitt ab und misst die Restzeit an der Tonspur selbst.
 * Stockt der Ton, steht damit auch die Uhr still.
 */
export function useSnippet(media: Media, handlers: SnippetHandlers) {
  // Ein einziges Element für die ganze Runde: iOS erlaubt den Ton erst nach einem Tipp.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Zählt jeden Start und jeden eigenen Stopp. Ein Abbruch mit alter Nummer war gewollt.
  const attemptRef = useRef(0);
  const [remaining, setRemaining] = useState(media.durationSeconds);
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
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const left = audio.ended ? 0 : Math.max(0, media.durationSeconds - audio.currentTime);
      setRemaining(left);
      setIsInterrupted(audio.paused && left > 0);

      if (left === 0) {
        audio.pause();
        setIsPlaying(false);
        handlers.onTimeUp();
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPlaying, handlers, media.durationSeconds]);

  async function play(source = media) {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.getAttribute("src") !== source.url || audio.readyState < 2) {
      audio.src = source.url;
    } else {
      audio.currentTime = 0;
    }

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
    const left = audio ? Math.max(0, media.durationSeconds - audio.currentTime) : 0;

    audio?.pause();
    setIsPlaying(false);

    return left;
  }

  return { audioRef, remaining, isPlaying, isInterrupted, play, resume, stop };
}
