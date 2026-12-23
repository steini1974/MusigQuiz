import type { SongVideo } from "../types/index.ts";
import { normalize } from "./collection/match.ts";
import type { SongName } from "./wrongAnswers.ts";

function songKey({ title, artist }: SongName): string {
  return `${normalize(title)}|${normalize(artist)}`;
}

export type VideoFinder = (song: SongName) => SongVideo | undefined;

export function createVideoFinder(videos: readonly SongVideo[]): VideoFinder {
  const byKey = new Map(videos.map((video) => [songKey(video), video]));

  return (song) => byKey.get(songKey(song));
}
