import type { Hit, OwnSong, Question } from "../../types/index.ts";
import {
  ANSWERS_PER_QUESTION,
  MIN_OWN_SONG_SECONDS,
  OWN_SONG_START,
  QUESTIONS_PER_ROUND,
  SNIPPET_SECONDS,
} from "../config.ts";
import { shuffle } from "../shuffle.ts";
import { addWrongAnswers, songLabel, type SongName } from "../wrongAnswers.ts";

/** Spielbar sind zugelassene Songs mit vollständigen Angaben. */
export function isPlayable(song: OwnSong): boolean {
  return song.included && song.title !== "" && song.artist !== "";
}

/** Darf ein erkannter Song ohne Nachfrage mitspielen? Bei 0 ist die Länge unbekannt. */
export function isLongEnough(durationSeconds: number): boolean {
  return durationSeconds === 0 || durationSeconds >= MIN_OWN_SONG_SECONDS;
}

export function pickSongs(songs: readonly OwnSong[], random = Math.random): OwnSong[] {
  return shuffle(songs.filter(isPlayable), random).slice(0, QUESTIONS_PER_ROUND);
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
    const answers: SongName[] = [song];
    addWrongAnswers(answers, own, ANSWERS_PER_QUESTION - 1, random);
    addWrongAnswers(answers, hits, ANSWERS_PER_QUESTION, random);

    return {
      id: song.id,
      media: {
        type: "audio" as const,
        url: urls.get(song.id) ?? "",
        ...snippetOf(song.durationSeconds),
      },
      answers: shuffle(answers.map(songLabel), random),
      correctAnswer: songLabel(song),
      detail: song.year ? String(song.year) : "",
    };
  });
}
