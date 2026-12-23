"use client";

import { useCallback, useEffect, useRef } from "react";

/** Kurzer Ton, damit man mit geschlossenen Augen merkt, dass es weitergeht. */
export function useSignal() {
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => () => void contextRef.current?.close(), []);

  /** Im Tipp aufrufen, sonst gibt das iPhone den Ton nicht frei. */
  const unlock = useCallback(() => {
    contextRef.current ??= new AudioContext();
    void contextRef.current.resume();
  }, []);

  const signal = useCallback(() => {
    const context = contextRef.current;
    if (!context) return;

    void context.resume();
    [660, 880].forEach((frequency, step) => {
      const start = context.currentTime + step * 0.2;
      const oscillator = new OscillatorNode(context, { frequency });
      const volume = new GainNode(context, { gain: 0.3 });

      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.35);
    });
  }, []);

  return { unlock, signal };
}
