import { normalize } from "./collection/match.ts";
import { shuffle } from "./shuffle.ts";

export interface SongName {
  title: string;
  artist: string;
}

export function songLabel({ title, artist }: SongName): string {
  return `${title}, ${artist}`;
}

/** Füllt die Antworten bis zur Anzahl auf. Gleiche Titel kommen nie doppelt vor. */
export function addWrongAnswers(
  answers: SongName[],
  candidates: readonly SongName[],
  count: number,
  random = Math.random,
) {
  const used = new Set(answers.map((answer) => normalize(answer.title)));

  for (const candidate of shuffle(candidates, random)) {
    if (answers.length >= count) return;

    const key = normalize(candidate.title);
    if (used.has(key)) continue;

    used.add(key);
    answers.push(candidate);
  }
}
