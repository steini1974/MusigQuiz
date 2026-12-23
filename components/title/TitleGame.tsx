"use client";

import { useState } from "react";
import GameBar from "@/components/game/GameBar";
import { gameScreenClass, panelClass, panelHeadingClass } from "@/components/game/styles";
import YouTubePlayer from "@/components/youtube/YouTubePlayer";
import { hits, videos } from "@/data";
import { t } from "@/lib/i18n";
import { buildTitleRound } from "@/lib/titleGame";
import { useHydrated } from "@/lib/useHydrated";
import { useYouTubeConsent } from "@/lib/useYouTubeConsent";
import TitleRound from "./TitleRound";

export default function TitleGame() {
  return useHydrated() ? <ConsentGate /> : <div className="min-h-svh" />;
}

/** Ohne Player geht dieses Spiel nicht. Das Skript lädt erst nach der Zustimmung. */
function ConsentGate() {
  const consent = useYouTubeConsent();
  const [firstRound] = useState(() => buildTitleRound(videos, hits));

  if (consent === "granted") return <TitleRound firstRound={firstRound} />;

  return (
    <div className="min-h-svh bg-ground">
      <main className={gameScreenClass}>
        <GameBar progress={t.home.title} />
        <section className={`wide:col-span-2 ${panelClass}`}>
          <h1 className={panelHeadingClass}>{t.title.needsPlayer}</h1>
          {/* Zeigt hier nur die Frage nach der Zustimmung oder den Weg dorthin. */}
          <YouTubePlayer videoId={firstRound.samples[0].videoId} title={t.title.warmup} />
        </section>
      </main>
    </div>
  );
}
