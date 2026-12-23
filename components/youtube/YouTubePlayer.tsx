"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { linkButtonClass } from "@/components/game/styles";
import { t } from "@/lib/i18n";
import { setYouTubeConsent, useYouTubeConsent } from "@/lib/useYouTubeConsent";
import { youtubeEmbedUrl } from "@/lib/youtube";
import ConsentBox from "./ConsentBox";
import { useYouTubePlayer } from "./useYouTubePlayer";

type PlayerProps = {
  videoId: string;
  title: string;
  /**
   * Ein neues Video startet sofort. Der Wechsel muss dann in einem Tipp mit
   * `flushSync` geschehen, sonst sperrt das iPhone den Ton.
   */
  startsNext?: boolean;
  /** Steht neben dem Knopf unter dem Player. */
  children?: ReactNode;
};

/**
 * Player von YouTube für alle Spiele. Er lädt erst nach der Zustimmung, denn
 * dabei erhält YouTube Daten. Nach den Regeln von YouTube darf nichts den Player
 * verdecken, er ist mindestens 200 x 200 Pixel gross und startet nur nach einem
 * Tipp, nie beim Laden der Seite.
 */
export default function YouTubePlayer(props: PlayerProps) {
  const consent = useYouTubeConsent();

  if (consent === "granted") return <Player {...props} />;

  return (
    <>
      {consent === "unknown" ? (
        <ConsentBox />
      ) : (
        <button
          type="button"
          onClick={() => setYouTubeConsent("unknown")}
          className={`self-start ${linkButtonClass}`}
        >
          {t.youtube.enable}
        </button>
      )}
      {props.children}
    </>
  );
}

const frameClass =
  "mx-auto aspect-video min-h-[200px] w-full shrink-0 border-0 bg-ink-soft tablet:max-w-[50svh] wide:short:max-w-[356px]";

function Player({ videoId, title, startsNext = false, children }: PlayerProps) {
  const { containerRef, status, hasStarted, needsTap, controls } =
    useYouTubePlayer(videoId);
  const shownIdRef = useRef(videoId);

  // Vor dem Zeichnen, damit der Befehl noch zum Tipp gehört.
  useLayoutEffect(() => {
    if (shownIdRef.current === videoId) return;
    shownIdRef.current = videoId;

    if (!startsNext) return controls.cue(videoId);

    // Ein Player darf erst starten, wenn er zu sehen ist.
    window.scrollTo({ top: 0 });
    controls.load(videoId);
  }, [videoId, startsNext, controls]);

  return (
    <>
      {status === "failed" && (
        // Ohne die Schnittstelle geht der gewöhnliche Player, gestartet von Hand.
        <iframe
          key={videoId}
          src={youtubeEmbedUrl(videoId)}
          title={title}
          allow="encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          // Ohne Herkunft verweigert YouTube das Abspielen.
          referrerPolicy="strict-origin-when-cross-origin"
          className={frameClass}
        />
      )}
      <div ref={containerRef} className={status === "failed" ? "hidden" : frameClass} />

      <div className="flex min-h-11 items-center justify-between gap-3">
        <div role="status" className="shrink-0">
          {needsTap && (
            <p className="max-w-36 leading-tight font-bold text-lime tablet:max-w-none tablet:text-xl">
              {t.youtube.tapPlay}
            </p>
          )}
          {!needsTap && !hasStarted && status !== "failed" && (
            <button
              type="button"
              disabled={status === "loading"}
              onClick={controls.play}
              className="min-h-11 bg-lime px-4 font-bold text-ink disabled:bg-ink-soft disabled:text-blush tablet:text-xl"
            >
              {t.youtube.play}
            </button>
          )}
        </div>
        {children}
      </div>
    </>
  );
}
