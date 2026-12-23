import type { Hit, OwnSong, Question } from "../../types/index.ts";
import {
  ANSWERS_PER_QUESTION,
  OWN_SONG_START,
  QUESTIONS_PER_ROUND,
  SNIPPET_SECONDS,
} from "../config.ts";
import { shuffle } from "../shuffle.ts";
import { normalize } from "./match.ts";

/** Spielbar sind zugelassene Songs mit vollständigen Angaben. */
export function isPlayable(song: OwnSong): boolean {
  return song.included && song.title !== "" && song.artist !== "";
}

export function pickSongs(songs: readonly OwnSong[], random = Math.random): OwnSong[] {
  return shuffle(songs.filter(isPlayable), random).slice(0, QUESTIONS_PER_ROUND);
}

function label(song: { title: string; artist: string }): string {
  return `${song.title}, ${song.artist}`;
}

/** Ausschnitt aus der Mitte des Songs. Kurze Dateien beginnen entsprechend früher. */
export function snippetOf(durationSeconds: number) {
  const latestStart = Math.max(0, durationSeconds - SNIPPET_SECONDS);
  const startSeconds = Math.min(durationSeconds * OWN_SONG_START, latestStart);

  return {
    startSeconds,
    durationSeconds:
      durationSeconds > 0 ? Math.min(SNIPPET_SECONDS, durationSeconds) : SNIPPET_SECONDS,
  };
}

/**
 * Falsche Antworten mischen eigene Songs und bekannte 80er-Hits. So verrät
 * die eigene Sammlung allein die Lösung nicht.
 */
export function buildOwnRound(
  picked: readonly OwnSong[],
  urls: ReadonlyMap<string, string>,
  songs: readonly OwnSong[],
  hits: readonly Hit[],
  random = Math.random,
): Question[] {
  const own = songs.filter(isPlayable);

  return picked.map((song) => {
    const used = new Set([normalize(song.title)]);
    const wrongAnswers: string[] = [];

    function take(
      candidates: readonly { title: string; artist: string }[],
      limit: number,
    ) {
      for (const candidate of shuffle(candidates, random)) {
        if (wrongAnswers.length >= limit) return;

        const key = normalize(candidate.title);
        if (used.has(key)) continue;

        used.add(key);
        wrongAnswers.push(label(candidate));
      }
    }

    take(own, ANSWERS_PER_QUESTION - 2);
    take(hits, ANSWERS_PER_QUESTION - 1);

    return {
      id: song.id,
      media: {
        type: "audio" as const,
        url: urls.get(song.id) ?? "",
        ...snippetOf(song.durationSeconds),
      },
      answers: shuffle([label(song), ...wrongAnswers], random),
      correctAnswer: label(song),
      detail: song.year ? String(song.year) : "",
    };
  });
}
