import { panelHeadingClass } from "@/components/game/styles";
import OwnPlayer from "@/components/song/OwnPlayer";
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
  ownUrl,
  onOwnError,
  showsPlayer,
  guessUntil,
}: {
  djName: string;
  song: Hit;
  video: SongVideo | undefined;
  /** Eigene Datei. Sie geht dem Video vor. */
  ownUrl: string | undefined;
  onOwnError: () => void;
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
      {ownUrl ? (
        <OwnPlayer url={ownUrl} onError={onOwnError} />
      ) : (
        video && (
          <YouTubePlayer
            videoId={video.videoId}
            title={`${song.title}, ${song.artist}`}
          />
        )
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
