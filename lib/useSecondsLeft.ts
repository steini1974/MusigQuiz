"use client";

import { useEffect, useState } from "react";

function secondsUntil(time: number, max: number): number {
  const seconds = Math.ceil((time - Date.now()) / 1000);

  return Math.min(max, Math.max(0, seconds));
}

/** Ganze Sekunden bis zu einem Zeitstempel. */
export function useSecondsLeft(until: number, max: number): number {
  const [remaining, setRemaining] = useState(() => secondsUntil(until, max));

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(secondsUntil(until, max)), 200);

    return () => window.clearInterval(timer);
  }, [until, max]);

  return remaining;
}
