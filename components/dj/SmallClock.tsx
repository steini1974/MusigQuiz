"use client";

import { DJ_GUESS_SECONDS } from "@/lib/config";
import { t } from "@/lib/i18n";
import { useSecondsLeft } from "@/lib/useSecondsLeft";

/** Countdown neben dem Player. */
export default function SmallClock({ until }: { until: number }) {
  const remaining = useSecondsLeft(until, DJ_GUESS_SECONDS);

  return (
    <p
      role="timer"
      className="shrink-0 font-display text-2xl leading-none font-black whitespace-nowrap text-lime tabular-nums tablet:text-5xl"
    >
      {remaining > 0 ? remaining : t.dj.timeUp}
    </p>
  );
}
