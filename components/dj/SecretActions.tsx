"use client";

import { useState } from "react";
import YouTubeLink from "@/components/game/YouTubeLink";
import {
  actionClass,
  linkButtonClass,
  secondaryActionClass,
} from "@/components/game/styles";
import { t } from "@/lib/i18n";
import type { Hit } from "@/types";

/** Knöpfe, die nur der DJ sieht. */
export default function SecretActions({
  song,
  onOtherSong,
  onMusicPlays,
  onAlreadyHeard,
}: {
  song: Hit;
  onOtherSong: () => void;
  onMusicPlays: () => void;
  onAlreadyHeard: () => void;
}) {
  const [copyLabel, setCopyLabel] = useState(t.dj.copy);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${song.title} ${song.artist}`);
      setCopyLabel(t.dj.copied);
    } catch {
      setCopyLabel(t.dj.copyFailed);
    }
  }

  return (
    <>
      <YouTubeLink song={song} className={secondaryActionClass} />
      <div className="grid grid-cols-2 gap-2 tablet:gap-3">
        <button type="button" onClick={copy} className={secondaryActionClass}>
          {copyLabel}
        </button>
        <button type="button" onClick={onOtherSong} className={secondaryActionClass}>
          {t.dj.otherSong}
        </button>
      </div>
      <button type="button" onClick={onMusicPlays} className={actionClass}>
        {t.dj.musicPlays}
      </button>
      <div>
        <button type="button" onClick={onAlreadyHeard} className={linkButtonClass}>
          {t.dj.alreadyHeard}
        </button>
        <p className="text-sm tablet:text-lg">{t.dj.alreadyHeardHint}</p>
      </div>
    </>
  );
}
