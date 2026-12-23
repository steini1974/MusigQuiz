import type { Hit } from "../types/index.ts";

/** Gewöhnlicher Link auf die Suche. BeatRush bettet nichts ein und lädt nichts vor. */
export function youtubeSearchUrl({ title, artist }: Hit): string {
  const query = new URLSearchParams({ search_query: `${title} ${artist}` });

  return `https://www.youtube.com/results?${query}`;
}
