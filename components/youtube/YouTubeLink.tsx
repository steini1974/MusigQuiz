"use client";

import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { useYouTubeConsent } from "@/lib/useYouTubeConsent";
import { youtubeSearchUrl, youtubeWatchUrl } from "@/lib/youtube";
import type { SongName } from "@/lib/wrongAnswers";

/** Öffnet das Video auf YouTube oder, wenn keines bekannt ist, die Suche. */
export default function YouTubeLink({
  song,
  videoId,
  className,
  children,
}: {
  song: SongName;
  videoId?: string;
  className: string;
  /** Eigener Text statt des üblichen Hinweises. */
  children?: ReactNode;
}) {
  const consent = useYouTubeConsent();

  let label = t.youtube.search;
  // BeatRush erfährt nicht, ob ein Video gesperrt ist. Darum steht der Hinweis immer da.
  if (videoId) label = consent === "granted" ? t.youtube.fallback : t.youtube.open;

  return (
    <a
      href={videoId ? youtubeWatchUrl(videoId) : youtubeSearchUrl(song)}
      target="_blank"
      rel="noopener"
      className={className}
    >
      {children ?? label}
    </a>
  );
}
