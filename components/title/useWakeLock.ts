"use client";

import { useEffect } from "react";

/** Hält den Bildschirm an, während das Handy umgedreht liegt. */
export function useWakeLock(isActive: boolean) {
  useEffect(() => {
    if (!isActive || !("wakeLock" in navigator)) return;

    let released = false;
    let lock: WakeLockSentinel | null = null;

    navigator.wakeLock
      .request("screen")
      .then((sentinel) => {
        lock = sentinel;
        if (released) void sentinel.release();
      })
      // Bei wenig Akku lehnt das Gerät ab. Das Spiel läuft trotzdem.
      .catch(() => {});

    return () => {
      released = true;
      void lock?.release();
    };
  }, [isActive]);
}
