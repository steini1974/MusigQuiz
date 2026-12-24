import type { Hit } from "../types/index.ts";
import { YEAR_POINTS, YEARS } from "./config.ts";
import { isHit } from "./isHit.ts";
import { parseRound, type UntimedRound } from "./untimed.ts";

export type YearRound = UntimedRound<Hit, number>;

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
