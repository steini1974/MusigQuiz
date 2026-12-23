"use client";

import { useEffect, useState } from "react";
import { panelHeadingClass } from "@/components/game/styles";
import { DJ_GUESS_SECONDS } from "@/lib/config";
import { t } from "@/lib/i18n";

function secondsUntil(time: number): number {
  const seconds = Math.ceil((time - Date.now()) / 1000);

  return Math.min(DJ_GUESS_SECONDS, Math.max(0, seconds));
}

/** Diesen Bildschirm sehen alle. Er darf den Song nicht verraten. */
export default function GuessClock({ until }: { until: number }) {
  const [remaining, setRemaining] = useState(() => secondsUntil(until));

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(secondsUntil(until)), 200);

    return () => window.clearInterval(timer);
  }, [until]);

  return (
    <>
      <h1 role="status" className={panelHeadingClass}>
        {remaining > 0 ? t.dj.guess : t.dj.timeUp}
      </h1>
      <p
        role="timer"
        className="font-display text-[min(10rem,38vw)] leading-[0.95] font-black tabular-nums tablet:text-[16rem] wide:text-[min(18vw,40svh,16rem)]"
      >
        {remaining}
      </p>
      <p className="font-semibold tablet:text-2xl">{t.dj.guessHint}</p>
    </>
  );
}
