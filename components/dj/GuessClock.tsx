"use client";

import { panelHeadingClass } from "@/components/game/styles";
import { DJ_GUESS_SECONDS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { useSecondsLeft } from "@/lib/useSecondsLeft";

/** Diesen Bildschirm sehen alle. Er darf den Song nicht verraten. */
export default function GuessClock({ until }: { until: number }) {
  const remaining = useSecondsLeft(until, DJ_GUESS_SECONDS);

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
