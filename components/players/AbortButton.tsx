"use client";

import { useState } from "react";
import { linkButtonClass } from "@/components/game/styles";
import { t } from "@/lib/i18n";

export default function AbortButton({ onAbort }: { onAbort: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`self-start ${linkButtonClass}`}
      >
        {t.players.abort}
      </button>
    );
  }

  return (
    <div>
      <p className="font-bold">{t.players.confirmAbort}</p>
      <div className="flex flex-wrap gap-x-5">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className={linkButtonClass}
        >
          {t.players.keepPlaying}
        </button>
        <button type="button" onClick={onAbort} className={linkButtonClass}>
          {t.players.abort}
        </button>
      </div>
    </div>
  );
}
