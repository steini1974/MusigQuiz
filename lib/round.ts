import type { Question, Song } from "../types/index.ts";
import {
  ALL_GENRES,
  ANSWERS_PER_QUESTION,
  GENRES_OUTSIDE_ALL,
  QUESTIONS_PER_ROUND,
  SNIPPET_SECONDS,
} from "./config.ts";
import { shuffle } from "./shuffle.ts";

export function listGenres(songs: readonly Song[]): string[] {
  return [...new Set(songs.map((song) => song.genre))];
}

/** Unbekannte Genres, etwa aus einem alten Link, fallen auf «alle» zurück. */
export function resolveGenre(songs: readonly Song[], genre: string | undefined): string {
  return genre && listGenres(songs).includes(genre) ? genre : ALL_GENRES;
}

/**
 * Stellt eine Runde zusammen. Kein Song kommt doppelt vor. Falsche Antworten
 * stammen möglichst aus demselben Genre, damit sie nicht sofort auffallen.
 */
export function buildRound(
  songs: readonly Song[],
  genre: string,
  random = Math.random
): Question[] {
  const pool = songs.filter((song) =>
    genre === ALL_GENRES ? !GENRES_OUTSIDE_ALL.includes(song.genre) : song.genre === genre
  );

  return shuffle(pool, random)
    .slice(0, QUESTIONS_PER_ROUND)
    .map((song) => {
      const others = shuffle(songs, random).filter((other) => other.title !== song.title);
      const titles = [
        ...others.filter((other) => other.genre === song.genre),
        ...others.filter((other) => other.genre !== song.genre),
      ].map((other) => other.title);
      const wrongAnswers = [...new Set(titles)].slice(0, ANSWERS_PER_QUESTION - 1);

      return {
        id: song.id,
        media: {
          type: "audio" as const,
          url: song.file,
          startSeconds: 0,
          durationSeconds: Math.min(SNIPPET_SECONDS, song.durationSeconds),
        },
        answers: shuffle([song.title, ...wrongAnswers], random),
        correctAnswer: song.title,
        detail: song.composer,
      };
    });
}
