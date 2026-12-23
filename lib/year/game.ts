import type { Hit } from "../../types/index.ts";
import { QUESTIONS_PER_ROUND, YEAR_POINTS, YEARS } from "../config.ts";
import { isHit } from "../isHit.ts";
import { shuffle } from "../shuffle.ts";

export interface YearGameState {
  songs: Hit[];
  /** Getippte Jahre. Ist die aktuelle Frage schon dabei, wird sie aufgelöst. */
  guesses: number[];
  /** Aktuelle Frage. Nach der letzten zeigt das Spiel das Ergebnis. */
  index: number;
}

export type YearGameAction =
  | { type: "guess"; year: number }
  | { type: "next" }
  | { type: "restart"; songs: Hit[] };

export function pickYearSongs(songs: readonly Hit[], random = Math.random): Hit[] {
  return shuffle(songs, random).slice(0, QUESTIONS_PER_ROUND);
}

export function createYearGame(songs: Hit[]): YearGameState {
  return { songs, guesses: [], index: 0 };
}

export function yearGameReducer(
  state: YearGameState,
  action: YearGameAction,
): YearGameState {
  const isOpen = state.guesses.length === state.index;

  switch (action.type) {
    case "guess":
      return isOpen && !isFinished(state)
        ? { ...state, guesses: [...state.guesses, action.year] }
        : state;

    case "next":
      return isOpen ? state : { ...state, index: state.index + 1 };

    case "restart":
      return createYearGame(action.songs);
  }
}

export function isFinished(state: YearGameState): boolean {
  return state.index === state.songs.length;
}

export function yearPoints(guess: number, year: number): number {
  return YEAR_POINTS[Math.abs(guess - year)] ?? 0;
}

export function yearScore({ songs, guesses }: YearGameState): number {
  return guesses.reduce(
    (sum, guess, position) => sum + yearPoints(guess, songs[position].year),
    0,
  );
}

export function exactCount({ songs, guesses }: YearGameState): number {
  return guesses.filter((guess, position) => guess === songs[position].year).length;
}

/** Liest einen gespeicherten Stand. Passt etwas nicht, beginnt eine neue Runde. */
export function parseYearGame(raw: string | null): YearGameState | null {
  try {
    const { songs, guesses, index } = JSON.parse(raw ?? "null") as YearGameState;
    const isValid =
      songs.length > 0 &&
      songs.every(isHit) &&
      guesses.every((guess) => YEARS.includes(guess)) &&
      Number.isInteger(index) &&
      index >= 0 &&
      index <= songs.length &&
      guesses.length <= songs.length &&
      (guesses.length === index || guesses.length === index + 1);

    return isValid ? { songs, guesses, index } : null;
  } catch {
    return null;
  }
}
