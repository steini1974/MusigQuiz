import type { Hit, OwnSong } from "../../types/index.ts";
import { shuffle } from "../shuffle.ts";
import { songLabel } from "../wrongAnswers.ts";
import { findHit } from "./match.ts";

/** Welche Songs einer Liste liegen als eigene Datei vor? Schlüssel ist `songLabel`. */
export function matchOwnSongs(
  list: readonly Hit[],
  own: readonly OwnSong[],
): Map<string, OwnSong> {
  const matches = new Map<string, OwnSong>();

  for (const song of own) {
    if (!song.included) continue;

    const hit = findHit(song, list);
    if (hit && !matches.has(songLabel(hit))) matches.set(songLabel(hit), song);
  }

  return matches;
}

/** Eigene Songs kommen zuerst dran, danach die übrigen spielbaren. */
export function mixSongs(
  list: readonly Hit[],
  isOwn: (song: Hit) => boolean,
  isPlayable: (song: Hit) => boolean,
  random = Math.random,
): Hit[] {
  return [
    ...shuffle(list.filter(isOwn), random),
    ...shuffle(
      list.filter((song) => !isOwn(song) && isPlayable(song)),
      random,
    ),
  ];
}
