import { compactTitleClass } from "@/components/game/styles";
import type { Hit } from "@/types";

export default function SongTitle({
  song,
  isCompact = false,
}: {
  song: Hit;
  /** Neben dem Player ist wenig Platz. */
  isCompact?: boolean;
}) {
  return (
    <div className={isCompact ? compactTitleClass : ""}>
      <p
        className={`font-display leading-none font-black [font-stretch:62%] hyphens-auto break-words ${
          isCompact
            ? "text-2xl tablet:text-5xl"
            : "text-4xl short:text-3xl tablet:text-7xl wide:short:text-3xl"
        }`}
      >
        {song.title}
      </p>
      <p
        className={`leading-tight font-semibold ${
          isCompact
            ? "mt-1 tablet:text-2xl wide:short:mt-0"
            : "mt-2 text-lg tablet:text-3xl"
        }`}
      >
        {song.artist}, {song.year}
      </p>
    </div>
  );
}
