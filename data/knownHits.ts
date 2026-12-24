import { findHit } from "@/lib/collection/match";
import type { Hit } from "@/types";
import { hits, numberOnes } from ".";
import moreHitsJson from "./weitere-hits.json";

/**
 * Alle Songs, die «Meine 80er» und das Radio-Quiz erkennen, mit dem ungefähren
 * Jahr. Die weiteren Hits dienen nur dem Erkennen und kommen in keiner Frage vor.
 */
export const knownHits: Hit[] = [
  ...hits,
  ...numberOnes.filter((song) => !findHit(song, hits)),
  ...moreHitsJson,
];
