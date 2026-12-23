import type { Hit } from "../types/index.ts";
import { QUESTIONS_PER_ROUND, YEAR_POINTS, YEARS } from "./config.ts";
import { isHit } from "./isHit.ts";
import { shuffle } from "./shuffle.ts";
import { parseRound, type UntimedRound } from "./untimed.ts";

export type YearRound = UntimedRound<Hit, number>;

export function pickYearSongs(songs: readonly Hit[], random = Math.random): Hit[] {
  return shuffle(songs, random).slice(0, QUESTIONS_PER_ROUND);
}

export function yearPoints(guess: number, year: number): number {
  return YEAR_POINTS[Math.abs(guess - year)] ?? 0;
}

export function yearScore({ questions, guesses }: YearRound): number {
  return guesses.reduce(
    (sum, guess, position) => sum + yearPoints(guess, questions[position].year),
    0,
  );
}

export function exactCount({ questions, guesses }: YearRound): number {
  return guesses.filter((guess, position) => guess === questions[position].year).length;
}

export function parseYearRound(raw: string | null): YearRound | null {
  return parseRound(raw, isHit, (guess) => YEARS.includes(guess as number));
}
