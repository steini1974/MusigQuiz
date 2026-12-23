"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { actionClass, secondaryActionClass } from "@/components/game/styles";
import { TIMELINE_MISTAKES } from "@/lib/config";
import { t } from "@/lib/i18n";
import { readStorage, writeStorage } from "@/lib/storage";
import { timelineScore, type TimelineState } from "@/lib/timeline";
import TimelineList from "./TimelineList";

const RECORD_KEY = "beatrush.timeline.record";

function readRecord(): number {
  return Number(readStorage(RECORD_KEY)) || 0;
}

export default function TimelineResult({
  state,
  onRestart,
}: {
  state: TimelineState;
  onRestart: () => void;
}) {
  const score = timelineScore(state);
  // Der alte Rekord, bevor dieses Ergebnis ihn ablöst.
  const [record] = useState(readRecord);
  const isRecord = score > record;

  useEffect(() => {
    if (isRecord) writeStorage(RECORD_KEY, String(score));
  }, [isRecord, score]);

  return (
    <div className="min-h-svh bg-ground">
      <main className="screen gap-5 tablet:gap-8 wide:grid wide:grid-cols-2">
        <section className="flex flex-col justify-center gap-4 bg-ink p-6 text-paper tablet:p-10 wide:short:gap-2 wide:short:p-4">
          <h1 className="font-display text-4xl font-extrabold tablet:text-6xl wide:short:text-2xl [font-stretch:75%]">
            {state.mistakes >= TIMELINE_MISTAKES ? t.timeline.over : t.timeline.all}
          </h1>
          <p className="font-display text-[min(6.5rem,26vw)] tablet:text-[11rem] wide:text-[min(13vw,28svh,11rem)] leading-none font-black text-lime">
            {score}
          </p>
          <p className="text-lg font-semibold tablet:text-2xl">{t.timeline.placed}</p>
          <p className="font-bold text-blush tablet:text-2xl">
            {isRecord ? t.timeline.newRecord : t.timeline.record(record)}
          </p>
        </section>

        <div className="flex flex-col justify-center gap-2">
          <button type="button" onClick={onRestart} className={actionClass}>
            {t.result.again}
          </button>
          <Link href="/" className={secondaryActionClass}>
            {t.result.home}
          </Link>
          <h2 className="mt-3 font-display text-2xl font-extrabold [font-stretch:75%] tablet:text-3xl">
            {t.timeline.title}
          </h2>
          <TimelineList placed={state.placed} newest={null} onPlace={null} />
        </div>
      </main>
    </div>
  );
}
