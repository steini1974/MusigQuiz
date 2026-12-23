import { createVideoFinder } from "@/lib/videos";
import type { Cover, EmojiPuzzle, Hit, Song } from "@/types";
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

export const emojiPuzzles: EmojiPuzzle[] = emojiJson;

/** Das Video zu einem Song, falls eines bekannt ist. */
export const findVideo = createVideoFinder(videosJson);

/** Bekannte Coverversionen der 80er mit ihrem Original. */
export const covers: Cover[] = coversJson;
