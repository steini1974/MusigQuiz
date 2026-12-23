import { t } from "@/lib/i18n";
import { youtubeSearchUrl } from "@/lib/youtube";
import type { Hit } from "@/types";

export default function YouTubeLink({
  song,
  className,
}: {
  song: Hit;
  className: string;
}) {
  return (
    <a
      href={youtubeSearchUrl(song)}
      target="_blank"
      rel="noopener"
      className={className}
    >
      {t.youtube}
    </a>
  );
}
