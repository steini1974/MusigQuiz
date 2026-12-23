import { panelHeadingClass } from "@/components/game/styles";
import YouTubePlayer from "@/components/youtube/YouTubePlayer";
import { t } from "@/lib/i18n";
import type { Hit, SongVideo } from "@/types";
import SmallClock from "./SmallClock";
import SongTitle from "./SongTitle";

/**
 * Der Song, wie ihn nur der DJ sieht. Die Ansicht bleibt während des Ratens
 * stehen, damit der Player weiterläuft.
 */
export default function SongPanel({
  djName,
  song,
  video,
  showsPlayer,
  guessUntil,
}: {
  djName: string;
  song: Hit;
  video: SongVideo | undefined;
  showsPlayer: boolean;
  /** `null`, solange die Zeit noch nicht läuft. */
  guessUntil: number | null;
}) {
  let help = t.dj.help;
  if (showsPlayer) help = guessUntil === null ? t.dj.helpPlayer : t.dj.helpPlaying;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className={panelHeadingClass}>{t.dj.secret(djName)}</h1>
        {guessUntil !== null && <SmallClock until={guessUntil} />}
      </div>
      <SongTitle song={song} isCompact={showsPlayer} />
      {video && (
        <YouTubePlayer videoId={video.videoId} title={`${song.title}, ${song.artist}`} />
      )}
      <p
        className={
          showsPlayer ? "leading-tight tablet:text-xl" : "font-semibold tablet:text-2xl"
        }
      >
        {help}
      </p>
    </>
  );
}
