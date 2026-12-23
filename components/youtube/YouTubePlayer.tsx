"use client";

import { linkButtonClass } from "@/components/game/styles";
import { t } from "@/lib/i18n";
import { setYouTubeConsent, useYouTubeConsent } from "@/lib/useYouTubeConsent";
import { youtubeEmbedUrl } from "@/lib/youtube";
import ConsentBox from "./ConsentBox";

/**
 * Player von YouTube für alle Spiele. Er lädt erst nach der Zustimmung, denn
 * dabei erhält YouTube Daten. Nach den Regeln von YouTube darf nichts den Player
 * verdecken, er ist mindestens 200 x 200 Pixel gross und startet nie von selbst.
 */
export default function YouTubePlayer({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const consent = useYouTubeConsent();

  if (consent === "unknown") return <ConsentBox />;

  if (consent === "declined") {
    return (
      <button
        type="button"
        onClick={() => setYouTubeConsent("unknown")}
        className={`self-start ${linkButtonClass}`}
      >
        {t.youtube.enable}
      </button>
    );
  }

  return (
    <iframe
      key={videoId}
      src={youtubeEmbedUrl(videoId)}
      title={title}
      allow="encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      // Ohne Herkunft verweigert YouTube das Abspielen.
      referrerPolicy="strict-origin-when-cross-origin"
      className="mx-auto aspect-video min-h-[200px] w-full shrink-0 border-0 bg-ink-soft tablet:max-w-[50svh] wide:short:max-w-[356px]"
    />
  );
}
