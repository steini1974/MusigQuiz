"use client";

import { useEffect, useRef, useState } from "react";
import { SNIPPET_SECONDS } from "@/lib/config";

type SnippetHandlers = {
  onPlaying: () => void;
  onTimeUp: () => void;
  onError: () => void;
};

/**
 * Spielt einen Ausschnitt ab und misst die Restzeit an der Tonspur selbst.
 * Stockt der Ton, steht damit auch die Uhr still.
 */
export function useSnippet(url: string, handlers: SnippetHandlers) {
  // Ein einziges Element für die ganze Runde: iOS erlaubt den Ton erst nach einem Tipp.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [remaining, setRemaining] = useState(SNIPPET_SECONDS);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const left = audio.ended ? 0 : Math.max(0, SNIPPET_SECONDS - audio.currentTime);
      setRemaining(left);

      if (left === 0) {
        audio.pause();
        setIsPlaying(false);
        handlers.onTimeUp();
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPlaying, handlers]);

  async function play(source = url) {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.getAttribute("src") !== source || audio.error) {
      audio.src = source;
    } else {
      audio.currentTime = 0;
    }

    setRemaining(SNIPPET_SECONDS);

    try {
      await audio.play();
      setIsPlaying(true);
      handlers.onPlaying();
    } catch (error) {
      // AbortError: Der Ausschnitt wurde absichtlich gestoppt oder gewechselt.
      if (error instanceof DOMException && error.name === "AbortError") return;
      handlers.onError();
    }
  }

  function stop() {
    const audio = audioRef.current;
    const left = audio ? Math.max(0, SNIPPET_SECONDS - audio.currentTime) : 0;

    audio?.pause();
    setIsPlaying(false);

    return left;
  }

  return { audioRef, remaining, isPlaying, play, stop };
}
