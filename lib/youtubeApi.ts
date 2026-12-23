/** Der Teil der IFrame Player API, den BeatRush braucht. */
export interface YouTubeApiPlayer {
  loadVideoById(video: { videoId: string; startSeconds: number }): void;
  playVideo(): void;
  cueVideoById(videoId: string): void;
  pauseVideo(): void;
  getCurrentTime(): number;
  destroy(): void;
}

interface PlayerEvents {
  onReady: () => void;
  onStateChange: (event: { data: number }) => void;
  onError: () => void;
  onAutoplayBlocked: () => void;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      host: string;
      width: string;
      height: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: PlayerEvents;
    },
  ) => YouTubeApiPlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const STATE_PLAYING = 1;

const SCRIPT_URL = "https://www.youtube.com/iframe_api";
/** So lange dürfen das Skript und danach der Player je zum Laden brauchen. */
export const LOAD_TIMEOUT_MS = 15000;

let loading: Promise<YouTubeApi> | null = null;

/** Lädt das Skript von YouTube. Nur nach der Zustimmung aufrufen. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);

    const script = document.createElement("script");
    const timeout = window.setTimeout(fail, LOAD_TIMEOUT_MS);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      // Der nächste Versuch lädt neu.
      loading = null;
      reject(new Error("YouTube lädt nicht"));
    }

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      resolve(window.YT!);
    };
    script.src = SCRIPT_URL;
    script.onerror = fail;
    document.head.append(script);
  });

  return loading;
}
