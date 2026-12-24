"use client";

import Link from "next/link";
import { useState } from "react";
import GameBar from "@/components/game/GameBar";
import {
  actionClass,
  gameScreenClass,
  panelClass,
  panelHeadingClass,
  secondaryActionClass,
} from "@/components/game/styles";
import YouTubePlayer from "@/components/youtube/YouTubePlayer";
import { hits, videos } from "@/data";
import { isPlayable } from "@/lib/collection/round";
import { useCollection } from "@/lib/collection/useCollection";
import { t } from "@/lib/i18n";
import { buildTitleRound } from "@/lib/titleGame";
import { useYouTubeConsent } from "@/lib/useYouTubeConsent";
import TitleRound from "./TitleRound";

export default function TitleGame() {
  const [usesYouTube, setUsesYouTube] = useState(false);

  return usesYouTube ? (
    <ConsentGate />
  ) : (
    <SourceChoice onYouTube={() => setUsesYouTube(true)} />
  );
}

/** Eigene Songs zuerst: Nur dort bleibt der Titel ohne Umdrehen verborgen. */
function SourceChoice({ onYouTube }: { onYouTube: () => void }) {
  const { songs } = useCollection();
  const ownCount = songs?.filter(isPlayable).length ?? 0;

  return (
    <div className="min-h-svh bg-ground">
      <main className={gameScreenClass}>
        <GameBar progress={t.home.title} />
        <section className={panelClass}>
          <h1 className={panelHeadingClass}>{t.title.source}</h1>
          <div className="flex flex-col gap-4 text-lg leading-snug font-semibold short:gap-2 short:text-base tablet:text-3xl">
            <p>{t.title.ownHint}</p>
            <p>{t.title.youtubeHint}</p>
          </div>
        </section>
        <div className="flex flex-col gap-3 short:gap-2 tablet:gap-5 wide:justify-center">
          <Link
            href={ownCount > 0 ? "/meine-80er/spielen" : "/meine-80er"}
            className={actionClass}
          >
            {t.title.withOwn}
          </Link>
          <button type="button" onClick={onYouTube} className={secondaryActionClass}>
            {t.title.withYouTube}
          </button>
        </div>
      </main>
    </div>
  );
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
