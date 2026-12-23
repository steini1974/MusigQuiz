import { t } from "@/lib/i18n";
import { youtubeSearchUrl, youtubeWatchUrl } from "@/lib/youtube";
import type { Hit } from "@/types";

/** Öffnet das Video auf YouTube oder, wenn keines bekannt ist, die Suche. */
export default function YouTubeLink({
  song,
  videoId,
  className,
}: {
  song: Hit;
  videoId?: string;
  className: string;
}) {
  return (
    <a
      href={videoId ? youtubeWatchUrl(videoId) : youtubeSearchUrl(song)}
      target="_blank"
      rel="noopener"
      className={className}
    >
      {videoId ? t.youtube.open : t.youtube.search}
    </a>
  );
}
