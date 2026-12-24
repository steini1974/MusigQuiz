"use client";

import { panelHeadingClass } from "@/components/game/styles";
import { RADIO_GUESS_SECONDS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { useSecondsLeft } from "@/lib/useSecondsLeft";

export default function RadioClock({ until }: { until: number }) {
  const remaining = useSecondsLeft(until, RADIO_GUESS_SECONDS);

  return (
    <>
      <h1 className={panelHeadingClass}>{t.radio.guess}</h1>
      <p
        role="timer"
        className="font-display text-[min(7rem,24vw)] leading-[0.95] font-black tabular-nums short:text-6xl tablet:text-[14rem] wide:text-[min(16vw,34svh,14rem)]"
      >
        {remaining > 0 ? (
          remaining
        ) : (
          <span className="text-4xl text-lime tablet:text-7xl">{t.radio.timeUp}</span>
        )}
      </p>
      <p className="leading-tight font-semibold tablet:text-2xl">{t.radio.guessHint}</p>
    </>
  );
}
