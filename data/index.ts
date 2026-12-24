import { findHit } from "@/lib/collection/match";
import { createVideoFinder } from "@/lib/videos";
import type { Cover, EmojiPuzzle, Hit, Song, SongVideo } from "@/types";
import emojiJson from "./emoji-80er.json";
import hitsJson from "./hits-80er.json";
import numberOnesJson from "./jahr-raten.json";
import coversJson from "./original-raten.json";
import songsJson from "./songs.json";
import videosJson from "./youtube-videos.json";

export const songs: Song[] = songsJson;

/** Bekannte 80er-Hits mit Erscheinungsjahr, ungefähr. */
export const hits: Hit[] = hitsJson;

/** Nummer-1-Hits der Schweizer Hitparade mit dem Jahr an der Spitze. */
export const numberOnes: Hit[] = numberOnesJson;

/** Alle Songs, die «Meine 80er» erkennt, mit dem ungefähren Jahr. */
export const knownHits: Hit[] = [
  ...hits,
  ...numberOnes.filter((song) => !findHit(song, hits)),
];

export const emojiPuzzles: EmojiPuzzle[] = emojiJson;

/** Songs mit einem Video auf YouTube. */
export const videos: SongVideo[] = videosJson;

/** Das Video zu einem Song, falls eines bekannt ist. */
export const findVideo = createVideoFinder(videos);

/** Bekannte Coverversionen der 80er mit ihrem Original. */
export const covers: Cover[] = coversJson;

/** Videos, deren Titel ein Jahr nennt, würden bei Fragen nach dem Jahr die Lösung verraten. */
export function findYearSafeVideo(song: Hit): SongVideo | undefined {
  const video = findVideo(song);

  return video?.showsYear ? undefined : video;
}
