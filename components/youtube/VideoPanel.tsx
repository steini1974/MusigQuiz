"use client";

import type { ReactNode } from "react";
import {
  compactTitleClass,
  panelClass,
  panelHeadingClass,
  secondaryActionClass,
} from "@/components/game/styles";
import { useYouTubeConsent } from "@/lib/useYouTubeConsent";
import type { SongName } from "@/lib/wrongAnswers";
import YouTubeLink from "./YouTubeLink";
import YouTubePlayer from "./YouTubePlayer";

/** Die dunkle Fläche mit Frage, Song und Player. */
export default function VideoPanel({
  prompt,
  song,
  videoId,
  verdict,
  className = "",
}: {
  prompt: string;
  song: SongName;
  videoId: string | undefined;
  /** Auflösung nach der Antwort. */
  verdict: ReactNode;
  className?: string;
}) {
  const consent = useYouTubeConsent();
  const showsPlayer = videoId !== undefined && consent !== "declined";

  const link = (
    <YouTubeLink
      song={song}
      videoId={videoId}
      className={
        showsPlayer
          ? "ml-auto flex min-h-8 items-center self-end text-right text-sm font-bold underline underline-offset-4 tablet:text-lg"
          : `text-ink ${secondaryActionClass}`
      }
    />
  );

  return (
    <section className={`${panelClass} ${className}`}>
      {/* Neben dem Player ist wenig Platz: Dort ersetzt die Auflösung die Frage. */}
      <div
        role="status"
        className={showsPlayer ? "min-h-15 tablet:min-h-24 wide:short:min-h-12" : ""}
      >
        {(showsPlayer && verdict) || <h1 className={panelHeadingClass}>{prompt}</h1>}
      </div>

      <div className={showsPlayer ? compactTitleClass : ""}>
        <p
          className={`font-display leading-none font-black [font-stretch:62%] hyphens-auto break-words ${
            showsPlayer
              ? "text-2xl tablet:text-5xl"
              : "text-4xl short:text-3xl tablet:text-7xl wide:short:text-3xl"
          }`}
        >
          {song.title}
        </p>
        <p
          className={`leading-tight font-semibold ${
            showsPlayer
              ? "mt-1 tablet:text-2xl wide:short:mt-0"
              : "mt-2 text-lg tablet:text-3xl"
          }`}
        >
          {song.artist}
        </p>
      </div>

      {videoId ? (
        <div className="flex flex-col gap-1">
          <YouTubePlayer
            videoId={videoId}
            title={`${song.title}, ${song.artist}`}
            startsNext
          >
            {link}
          </YouTubePlayer>
        </div>
      ) : (
        link
      )}
      {!showsPlayer && (
        <div role="status" className="min-h-18 short:min-h-14 tablet:min-h-24">
          {verdict}
        </div>
      )}
    </section>
  );
}
