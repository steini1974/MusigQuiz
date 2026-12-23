import type { SongName } from "./wrongAnswers.ts";

export const YOUTUBE_TERMS_URL = "https://www.youtube.com/t/terms";
export const GOOGLE_PRIVACY_URL = "https://policies.google.com/privacy";

/** Gewöhnlicher Link auf die Suche, für Songs ohne festes Video. */
export function youtubeSearchUrl({ title, artist }: SongName): string {
  const query = new URLSearchParams({ search_query: `${title} ${artist}` });

  return `https://www.youtube.com/results?${query}`;
}

export function youtubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?${new URLSearchParams({ v: videoId })}`;
}

export function youtubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?playsinline=1&rel=0`;
}
