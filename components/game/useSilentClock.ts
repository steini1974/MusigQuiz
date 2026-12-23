"use client";

import { useEffect, useRef, useState } from "react";
import type { ClockHandlers } from "./useSnippet";

/** Uhr für Rätsel ohne Ton. */
export function useSilentClock(durationSeconds: number, handlers: ClockHandlers) {
  const endsAtRef = useRef(0);
  const [remaining, setRemaining] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      const left = secondsUntil(endsAtRef.current);
      setRemaining(left);

      if (left === 0) {
        setIsRunning(false);
        handlers.onTimeUp();
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isRunning, handlers]);

  function start() {
    endsAtRef.current = performance.now() + durationSeconds * 1000;
    setRemaining(durationSeconds);
    setIsRunning(true);
    handlers.onPlaying();
  }

  function stop() {
    setIsRunning(false);

    return secondsUntil(endsAtRef.current);
  }

  return { remaining, start, stop };
}

function secondsUntil(time: number): number {
  return Math.max(0, (time - performance.now()) / 1000);
}
