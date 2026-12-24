"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { OWN_SONG_START } from "@/lib/config";
import { t } from "@/lib/i18n";
import { setNeutralMediaSession } from "@/lib/neutralMediaSession";

/**
 * Spielt eine eigene Datei. Das Audio-Element bleibt für alle Songs dasselbe,
 * denn das iPhone gibt den Ton pro Element nach einem Tipp frei.
 */
export default function OwnPlayer({
  url,
  startsNext = false,
  onError,
}: {
  url: string;
  /** Wie beim `YouTubePlayer`: Der nächste Song startet noch im Tipp. */
  startsNext?: boolean;
  onError: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shownUrlRef = useRef(url);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    setNeutralMediaSession();

    return () => audio?.pause();
  }, []);

  function play() {
    // Lehnt der Browser ab, bleibt der Knopf stehen. Defekte Dateien meldet onError.
    audioRef.current?.play().catch(() => {});
  }

  // Vor dem Zeichnen, damit der Befehl noch zum Tipp gehört.
  useLayoutEffect(() => {
    if (shownUrlRef.current === url) return;
    shownUrlRef.current = url;

    if (!startsNext) return;

    window.scrollTo({ top: 0 });
    play();
  }, [url, startsNext]);

  return (
    <div className="flex flex-col gap-3 bg-ink-soft p-4 short:gap-2 short:p-3 tablet:gap-5 tablet:p-6">
      <audio
        ref={audioRef}
        src={url}
        preload="auto"
        // Wie im Quiz nicht am Anfang, dort reden bei Aufnahmen manchmal andere.
        onLoadedMetadata={({ currentTarget: audio }) => {
          if (Number.isFinite(audio.duration)) {
            audio.currentTime = audio.duration * OWN_SONG_START;
          }
        }}
        onPlaying={() => {
          setNeutralMediaSession();
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onEmptied={() => {
          setIsPlaying(false);
          setProgress(0);
        }}
        onTimeUpdate={({ currentTarget: { currentTime, duration } }) =>
          setProgress(duration > 0 ? currentTime / duration : 0)
        }
        onError={onError}
      />
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={isPlaying ? () => audioRef.current?.pause() : play}
          className="min-h-12 bg-lime px-5 font-bold text-ink tablet:min-h-16 tablet:text-2xl"
        >
          {isPlaying ? t.ownPlayer.pause : t.youtube.play}
        </button>
        <p className="text-right text-sm leading-tight font-semibold tablet:text-lg">
          {t.ownPlayer.source}
        </p>
      </div>
      <div aria-hidden className="h-2 bg-ink">
        <div className="h-full bg-lime" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
